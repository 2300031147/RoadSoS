const prisma = require('../config/database');

async function triggerSOS(req, res, next) {
  try {
    const { lat, lng, notes } = req.body;
    const userId = req.user.id;

    // Strict Coordinate Validation
    const nLat = parseFloat(lat);
    const nLng = parseFloat(lng);
    if (isNaN(nLat) || isNaN(nLng) || nLat < -90 || nLat > 90 || nLng < -180 || nLng > 180) {
      return res.status(400).json({ error: 'Valid spatial coordinates (Lat/Lng) are required.' });
    }

    const incident = await prisma.incident.create({
      data: { userId, lat: nLat, lng: nLng, status: 'open', notes: notes || null },
    });

    const nearby = await prisma.$queryRawUnsafe(
      `SELECT s.id, s.name, s.type, s.phone, s.lat, s.lng,
        ST_Distance_Sphere(ST_SRID(POINT(s.lng,s.lat),4326),ST_SRID(POINT(?,?),4326)) AS dist
       FROM services s WHERE s.is_available=TRUE
        AND ST_Distance_Sphere(ST_SRID(POINT(s.lng,s.lat),4326),ST_SRID(POINT(?,?),4326))<=10000
       ORDER BY dist LIMIT 10`,
      parseFloat(lng), parseFloat(lat), parseFloat(lng), parseFloat(lat)
    );

    const typePicked = {};
    const toCreate = [];
    for (const svc of nearby) {
      if (!typePicked[svc.type]) {
        typePicked[svc.type] = true;
        toCreate.push({ incidentId: incident.id, serviceId: svc.id, status: 'dispatched', dispatchedAt: new Date() });
      }
    }
    if (toCreate.length) await prisma.incidentResponder.createMany({ data: toCreate });
    await prisma.incident.update({ where: { id: incident.id }, data: { status: 'active' } });

    const full = await prisma.incident.findUnique({
      where: { id: incident.id },
      include: {
        responders: { include: { service: true } },
        user: { select: { id:true, name:true, phone:true, bloodGroup:true, allergies:true, insuranceInfo:true, contacts:true } },
      },
    });

    const fmt = formatIncident(full);
    const io = req.app.get('io');
    if (io) { 
      io.to(`incident:${incident.id}`).emit('incident:update', fmt); 
      io.to('admin').emit('incident:new', fmt); 
      // NEW: Dispatch to the specific assigned services so their apps ring!
      toCreate.forEach(c => io.to(`service:${c.serviceId}`).emit('incident:new', fmt));
    }

    const q = req.app.get('notificationQueue');
    if (q) await q.add('sos-alert', { incidentId: incident.id, userId });

    res.status(201).json({ message: 'SOS triggered. Help is on the way.', incident: fmt });
  } catch (err) { next(err); }
}

async function getIncident(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    const incident = await prisma.incident.findUnique({
      where: { id },
      include: {
        responders: { include: { service: true } },
        locations: { orderBy: { recordedAt: 'desc' }, take: 50 },
        user: { select: { id:true, name:true, phone:true, bloodGroup:true, allergies:true, contacts:true } },
      },
    });
    if (!incident) return res.status(404).json({ error: 'Not found.' });
    if (incident.userId !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ error: 'Access denied.' });
    res.json({ incident: formatIncident(incident) });
  } catch (err) { next(err); }
}

async function getHistory(req, res, next) {
  try {
    const page = parseInt(req.query.page) || 1, limit = parseInt(req.query.limit) || 20;
    const [incidents, total] = await Promise.all([
      prisma.incident.findMany({ where: { userId: req.user.id }, include: { responders: { include: { service: { select: { id:true, name:true, type:true } } } } }, orderBy: { createdAt: 'desc' }, skip: (page-1)*limit, take: limit }),
      prisma.incident.count({ where: { userId: req.user.id } }),
    ]);
    res.json({ incidents: incidents.map(formatIncident), pagination: { page, limit, total, totalPages: Math.ceil(total/limit) } });
  } catch (err) { next(err); }
}

async function updateStatus(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    const { status } = req.body;
    if (!['open','active','resolved'].includes(status)) return res.status(400).json({ error: 'Invalid status.' });

    const incident = await prisma.incident.findUnique({
      where: { id },
      include: { responders: true }
    });

    if (!incident) return res.status(404).json({ error: 'Incident not found.' });

    // Authorization: Admin, Victim (to resolve), or Assigned Responder
    const isVictim = incident.userId === req.user.id;
    const isAssigned = incident.responders.some(r => r.serviceId === req.user.serviceId);
    const isAdmin = req.user.role === 'admin';

    if (!isAdmin && !isAssigned && !(isVictim && status === 'resolved')) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    const data = { status };
    if (status === 'resolved') data.resolvedAt = new Date();
    const updated = await prisma.incident.update({ where: { id }, data, include: { responders: { include: { service: true } } } });
    const fmt = formatIncident(updated);
    const io = req.app.get('io');
    if (io) { io.to(`incident:${id}`).emit('incident:update', fmt); io.to('admin').emit('incident:update', fmt); }
    res.json({ message: `Status → ${status}.`, incident: fmt });
  } catch (err) { next(err); }
}

async function postLocation(req, res, next) {
  try {
    const incidentId = parseInt(req.params.id);
    const { serviceId, lat, lng } = req.body;
    if (!serviceId || !lat || !lng) return res.status(400).json({ error: 'serviceId, lat, lng required.' });

    // Authorization: Only the responder themselves or admin
    if (req.user.role !== 'admin' && req.user.serviceId !== parseInt(serviceId)) {
      return res.status(403).json({ error: 'Access denied. You can only update your own location.' });
    }

    const loc = await prisma.responderLocation.create({ data: { incidentId, serviceId: parseInt(serviceId), lat: parseFloat(lat), lng: parseFloat(lng) } });
    const io = req.app.get('io');
    if (io) io.to(`incident:${incidentId}`).emit('location:update', { incidentId, serviceId: parseInt(serviceId), lat: parseFloat(lat), lng: parseFloat(lng), recordedAt: loc.recordedAt });
    res.json({ message: 'Location recorded.', location: loc });
  } catch (err) { next(err); }
}

async function updateResponderStatus(req, res, next) {
  try {
    const incidentId = parseInt(req.params.id), responderId = parseInt(req.params.responderId);
    const { status } = req.body;
    if (!['dispatched','en_route','arrived'].includes(status)) return res.status(400).json({ error: 'Invalid status.' });

    const responder = await prisma.incidentResponder.findUnique({ where: { id: responderId } });
    if (!responder) return res.status(404).json({ error: 'Responder not found.' });

    // Authorization: Only the responder themselves or admin
    if (req.user.role !== 'admin' && req.user.serviceId !== responder.serviceId) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    const data = { status };
    if (status === 'en_route') data.enRouteAt = new Date();
    if (status === 'arrived') data.arrivedAt = new Date();
    const resp = await prisma.incidentResponder.update({ where: { id: responderId }, data, include: { service: true } });
    const io = req.app.get('io');
    if (io) io.to(`incident:${incidentId}`).emit('responder:update', { incidentId, responder: resp });
    res.json({ message: `Responder → ${status}.`, responder: resp });
  } catch (err) { next(err); }
}

async function updateVitals(req, res, next) {
  try {
    const incidentId = parseInt(req.params.id);
    const { heartRate, bloodPressureSys, bloodPressureDia, oxygenLevel, consciousness, traumaDetails } = req.body;

    const incident = await prisma.incident.findUnique({
      where: { id: incidentId },
      include: { responders: { include: { service: true } } }
    });

    if (!incident) return res.status(404).json({ error: 'Incident not found' });

    // Authorization: Only assigned ambulance or admin
    const isAssignedAmbulance = incident.responders.some(
      r => r.serviceId === req.user.serviceId && r.service.type === 'ambulance'
    );
    const isAdmin = req.user.role === 'admin';

    if (!isAdmin && !isAssignedAmbulance) {
      return res.status(403).json({ error: 'Access denied. Only assigned ambulances can update vitals.' });
    }

    const vitals = await prisma.patientVitals.upsert({
      where: { incidentId },
      update: { heartRate, bloodPressureSys, bloodPressureDia, oxygenLevel, consciousness, traumaDetails },
      create: { incidentId, heartRate, bloodPressureSys, bloodPressureDia, oxygenLevel, consciousness, traumaDetails },
    });

    const io = req.app.get('io');
    if (io) io.to(`incident:${incidentId}`).emit('vitals:update', { incidentId, vitals, recordedAt: new Date() });

    res.json({ message: 'Vitals updated.', vitals });
  } catch (err) { next(err); }
}

function formatIncident(inc) {
  const out = { ...inc, lat: Number(inc.lat), lng: Number(inc.lng) };
  if (out.responders) out.responders = out.responders.map(r => ({ ...r, service: r.service ? { ...r.service, lat: Number(r.service.lat), lng: Number(r.service.lng) } : r.service }));
  if (out.locations) out.locations = out.locations.map(l => ({ ...l, lat: Number(l.lat), lng: Number(l.lng) }));
  return out;
}

module.exports = { triggerSOS, getIncident, getHistory, updateStatus, postLocation, updateResponderStatus, updateVitals };
