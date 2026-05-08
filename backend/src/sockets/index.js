const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';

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

    // Join an incident room to receive real-time updates
    socket.on('join:incident', (incidentId) => {
      socket.join(`incident:${incidentId}`);
      console.log(`  User ${socket.user.id} joined incident:${incidentId}`);
    });

    socket.on('leave:incident', (incidentId) => {
      socket.leave(`incident:${incidentId}`);
    });

    // Responder location update (alternative to REST endpoint)
    socket.on('location:push', (data) => {
      const now = Date.now();
      // Rate limit: Max 1 push per second per socket
      if (socket.lastLocationPush && now - socket.lastLocationPush < 1000) {
        return;
      }
      socket.lastLocationPush = now;

      const { incidentId, serviceId, lat, lng } = data;
      io.to(`incident:${incidentId}`).emit('location:update', {
        incidentId, serviceId, lat, lng,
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
