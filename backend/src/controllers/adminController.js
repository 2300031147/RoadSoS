const prisma = require('../config/database');

async function getAllIncidents(req, res, next) {
  try {
    const page = parseInt(req.query.page) || 1, limit = parseInt(req.query.limit) || 50;
    const status = req.query.status || undefined;
    const where = status ? { status } : {};
    const [incidents, total] = await Promise.all([
      prisma.incident.findMany({ where, include: { user: { select: { id:true, name:true, phone:true } }, responders: { include: { service: { select: { id:true, name:true, type:true } } } } }, orderBy: { createdAt: 'desc' }, skip: (page-1)*limit, take: limit }),
      prisma.incident.count({ where }),
    ]);
    res.json({ incidents: incidents.map(i => ({ ...i, lat: Number(i.lat), lng: Number(i.lng) })), pagination: { page, limit, total, totalPages: Math.ceil(total/limit) } });
  } catch (err) { next(err); }
}

async function getAllServices(req, res, next) {
  try {
    const services = await prisma.service.findMany({ orderBy: { name: 'asc' } });
    res.json({ services: services.map(s => ({ ...s, lat: Number(s.lat), lng: Number(s.lng) })) });
  } catch (err) { next(err); }
}

async function createService(req, res, next) {
  try {
    const { name, type, phone, address, lat, lng } = req.body;
    const svc = await prisma.service.create({ data: { name, type, phone, address, lat: parseFloat(lat), lng: parseFloat(lng) } });
    res.status(201).json({ message: 'Service created.', service: { ...svc, lat: Number(svc.lat), lng: Number(svc.lng) } });
  } catch (err) { next(err); }
}

async function updateService(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    const { name, type, phone, address, lat, lng, isAvailable } = req.body;
    const data = {};
    if (name !== undefined) data.name = name;
    if (type !== undefined) data.type = type;
    if (phone !== undefined) data.phone = phone;
    if (address !== undefined) data.address = address;
    if (lat !== undefined) data.lat = parseFloat(lat);
    if (lng !== undefined) data.lng = parseFloat(lng);
    if (isAvailable !== undefined) data.isAvailable = isAvailable;
    const svc = await prisma.service.update({ where: { id }, data });
    res.json({ message: 'Service updated.', service: { ...svc, lat: Number(svc.lat), lng: Number(svc.lng) } });
  } catch (err) { next(err); }
}

async function deleteService(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    await prisma.service.delete({ where: { id } });
    res.json({ message: 'Service deleted.' });
  } catch (err) { next(err); }
}

async function getAnalytics(req, res, next) {
  try {
    const [totalIncidents, activeIncidents, resolvedIncidents, totalServices, servicesByType, recentIncidents] = await Promise.all([
      prisma.incident.count(),
      prisma.incident.count({ where: { status: 'active' } }),
      prisma.incident.count({ where: { status: 'resolved' } }),
      prisma.service.count(),
      prisma.service.groupBy({ by: ['type'], _count: { id: true } }),
      prisma.incident.findMany({ orderBy: { createdAt: 'desc' }, take: 100, select: { id:true, lat:true, lng:true, status:true, createdAt:true, resolvedAt:true } }),
    ]);

    // Calculate average response time for resolved incidents
    const resolvedWithTimes = await prisma.incident.findMany({
      where: { status: 'resolved', resolvedAt: { not: null } },
      select: { createdAt: true, resolvedAt: true },
      take: 200,
    });
    let avgResponseMs = 0;
    if (resolvedWithTimes.length > 0) {
      const totalMs = resolvedWithTimes.reduce((sum, i) => sum + (i.resolvedAt.getTime() - i.createdAt.getTime()), 0);
      avgResponseMs = totalMs / resolvedWithTimes.length;
    }

    // Incidents by day (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const dailyIncidents = await prisma.$queryRawUnsafe(
      `SELECT DATE(created_at) as date, COUNT(*) as count FROM incidents WHERE created_at >= ? GROUP BY DATE(created_at) ORDER BY date`,
      thirtyDaysAgo
    );

    res.json({
      overview: { totalIncidents, activeIncidents, resolvedIncidents, totalServices, avgResponseMinutes: Math.round(avgResponseMs / 60000) },
      servicesByType: servicesByType.map(s => ({ type: s.type, count: s._count.id })),
      dailyIncidents: dailyIncidents.map(d => ({ date: d.date, count: Number(d.count) })),
      heatmapData: recentIncidents.map(i => ({ lat: Number(i.lat), lng: Number(i.lng), status: i.status })),
    });
  } catch (err) { next(err); }
}

async function dispatchService(req, res, next) {
  try {
    const { incidentId, serviceId } = req.body;
    const responder = await prisma.incidentResponder.create({
      data: { incidentId: parseInt(incidentId), serviceId: parseInt(serviceId), status: 'dispatched', dispatchedAt: new Date() },
      include: { service: true },
    });
    const io = req.app.get('io');
    if (io) io.to(`incident:${incidentId}`).emit('responder:update', { incidentId, responder });
    res.status(201).json({ message: 'Service dispatched.', responder });
  } catch (err) { next(err); }
}

module.exports = { getAllIncidents, getAllServices, createService, updateService, deleteService, getAnalytics, dispatchService };
