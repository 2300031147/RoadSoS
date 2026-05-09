const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  console.error('CRITICAL: JWT_SECRET environment variable is not set!');
  process.exit(1);
}

function setupSocket(io) {
  // Auth middleware for socket connections
  io.use((socket, next) => {
    const token = socket.handshake.auth.token || socket.handshake.query.token;
    if (!token) return next(new Error('Authentication required'));
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      socket.user = decoded;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: user ${socket.user.id} (${socket.user.role})`);

    // Join user-specific room
    socket.join(`user:${socket.user.id}`);

    // Admins join admin room
    if (socket.user.role === 'admin') {
      socket.join('admin');
    }

    // Join role and service rooms for responders
    if (['hospital', 'police', 'ambulance'].includes(socket.user.role)) {
      socket.join(`role:${socket.user.role}`);
    }
    
    // The user token doesn't include serviceId by default, but we can have them emit an event to register it.
    socket.on('register:service', (serviceId) => {
      socket.join(`service:${serviceId}`);
      console.log(`  User ${socket.user.id} registered to service:${serviceId}`);
    });

    // Join an incident room to receive real-time updates
    socket.on('join:incident', (incidentId) => {
      socket.join(`incident:${incidentId}`);
      console.log(`  User ${socket.user.id} joined incident:${incidentId}`);
    });

    socket.on('leave:incident', (incidentId) => {
      socket.leave(`incident:${incidentId}`);
    });

    // Responder location update
    socket.on('location:push', async (data) => {
      const now = Date.now();
      // Rate limit: Max 1 push per second per socket
      if (socket.lastLocationPush && now - socket.lastLocationPush < 1000) {
        return;
      }
      socket.lastLocationPush = now;

      const { incidentId, serviceId, lat, lng } = data;

      if (!incidentId && serviceId) {
        // Idle driver streaming location - update DB so /services/nearby sees them
        try {
          await require('../config/database').service.update({
            where: { id: serviceId },
            data: { lat: parseFloat(lat), lng: parseFloat(lng) }
          });
        } catch (e) {
          console.error('Failed to save idle location', e);
        }
        return;
      }

      // Security check: Is this responder assigned to this incident?
      try {
        const assigned = await require('../config/database').incidentResponder.findFirst({
          where: { incidentId: parseInt(incidentId), serviceId: socket.user.serviceId }
        });
        if (!assigned && socket.user.role !== 'admin') {
          console.warn(`⚠️ Unauthorized location push from user ${socket.user.id} for incident ${incidentId}`);
          return;
        }
      } catch (e) { return; }

      io.to(`incident:${incidentId}`).emit('location:update', {
        incidentId, serviceId, lat, lng,
        recordedAt: new Date(),
      });
    });

    // Real-time patient vitals from ambulance -> hospital
    socket.on('vitals:update', async (data) => {
      const { incidentId, vitals } = data;
      
      // Security check: Only assigned ambulance can push vitals
      try {
        const responder = await require('../config/database').incidentResponder.findFirst({
          where: { incidentId: parseInt(incidentId), serviceId: socket.user.serviceId },
          include: { service: true }
        });
        if ((!responder || responder.service.type !== 'ambulance') && socket.user.role !== 'admin') {
          return;
        }
      } catch (e) { return; }

      io.to(`incident:${incidentId}`).emit('vitals:update', {
        incidentId, vitals,
        recordedAt: new Date(),
      });
    });

    socket.on('disconnect', () => {
      console.log(`🔌 Socket disconnected: user ${socket.user.id}`);
    });
  });

  return io;
}

module.exports = setupSocket;
