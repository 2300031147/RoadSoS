require('dotenv').config();

const express = require('express');
const http = require('http');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const { Server } = require('socket.io');

const setupSocket = require('./sockets');
const { setupQueues } = require('./jobs/queue');
const errorHandler = require('./middleware/errorHandler');

// Routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const serviceRoutes = require('./routes/services');
const incidentRoutes = require('./routes/incidents');
const adminRoutes = require('./routes/admin');

const app = express();
const server = http.createServer(app);

const allowedOrigins = process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : ['http://localhost:5173'];

// Socket.io
const io = new Server(server, {
  cors: { origin: allowedOrigins, methods: ['GET', 'POST'] },
});
setupSocket(io);
app.set('io', io);

// BullMQ
const notificationQueue = setupQueues();
app.set('notificationQueue', notificationQueue);

// Middleware
app.use(helmet());
app.use(compression());
app.use(cors({ origin: allowedOrigins }));
// Rate Limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 150,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests from this IP.' }
});

const authLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10, // Harder limit for auth (10 attempts/hour)
  message: { error: 'Security lockdown: too many login attempts.' }
});

const sosTriggerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  limit: 3, // Only 3 SOS triggers per hour per user (prevent spam)
  message: { error: 'Emergency limit reached. If this is a real emergency, contact local authorities directly.' }
});

app.use(express.json({ limit: '10kb' })); // Prevent large JSON attacks
app.use('/api/', apiLimiter);
app.use('/api/auth', authLimiter);
app.use('/api/incidents/trigger', sosTriggerLimiter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), uptime: process.uptime() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/incidents', incidentRoutes);
app.use('/api/admin', adminRoutes);

// 404
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found.` });
});

// Error handler
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`\n🚀 RoadSOS Backend running on http://localhost:${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/api/health\n`);
});

module.exports = { app, server };
