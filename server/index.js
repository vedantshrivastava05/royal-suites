// =============================================
// ROYAL SUITES - Main Server Entry Point
// =============================================

require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

const app = express();
const httpServer = http.createServer(app);

// ---- Socket.IO Setup ----
const io = new Server(httpServer, {
  cors: { origin: '*', methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'] }
});

// Make io accessible in routes via req.app.get('io')
app.set('io', io);

// ---- Socket.IO Namespaces / Rooms ----
io.on('connection', (socket) => {
  console.log(`[Socket] Connected: ${socket.id}`);

  // Staff joins "staff" channel
  socket.on('join_staff', () => {
    socket.join('staff');
    console.log(`[Socket] Staff joined: ${socket.id}`);
  });

  // Guest joins their room channel
  socket.on('join_room', (roomNo) => {
    socket.join(`room_${roomNo}`);
    console.log(`[Socket] Guest joined room_${roomNo}: ${socket.id}`);
  });

  socket.on('disconnect', () => {
    console.log(`[Socket] Disconnected: ${socket.id}`);
  });
});

// ---- Middleware ----
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.socket.io", "https://cdnjs.cloudflare.com", "https://api.qrserver.com", "https://checkout.razorpay.com"],
      scriptSrcAttr: ["'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https://api.qrserver.com"],
      connectSrc: ["'self'", "ws:", "wss:", "https://lumberjack.razorpay.com", "https://api.razorpay.com"],
      frameSrc: ["'self'", "https://api.razorpay.com", "https://checkout.razorpay.com"]
    }
  }
}));

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ---- Rate Limiting ----
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  message: { error: 'Too many requests, please try again later.' }
});
app.use('/api/', apiLimiter);

// ---- Serve Static Frontend ----
app.use(express.static(path.join(__dirname, '../public')));

// Guest page route — serves guest portal SPA
app.get('/guest', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/pages/guest.html'));
});

// Staff page route
app.get('/staff', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/pages/staff.html'));
});

// ---- API Routes ----
app.use('/api/auth', require('./routes/auth'));
app.use('/api/rooms', require('./routes/rooms'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/services', require('./routes/services'));
app.use('/api/issues', require('./routes/issues'));
app.use('/api', require('./routes/misc'));

// ---- 404 Fallback ----
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// ---- Error Handler ----
app.use((err, req, res, next) => {
  console.error('[Error]', err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

// ---- MongoDB + Server Start ----
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/royal_suites';

mongoose.connect(MONGODB_URI)
  .then(async () => {
    console.log('[MongoDB] Connected to:', MONGODB_URI.split('@').pop() || MONGODB_URI);

    // Auto-initialize rooms if empty
    const { Room } = require('./models');
    const { ROOM_NUMBERS } = require('./catalog');
    const count = await Room.countDocuments();
    if (count === 0) {
      await Room.insertMany(ROOM_NUMBERS.map(roomNo => ({
        roomNo,
        floor: Math.floor(roomNo / 100),
        roomRate: 3500
      })));
      console.log('[Init] Rooms seeded:', ROOM_NUMBERS.join(', '));
    }

    httpServer.listen(PORT, () => {
      console.log(`[Server] Royal Suites running at http://localhost:${PORT}`);
      console.log(`[Server] Guest portal: http://localhost:${PORT}/guest?room=101`);
      console.log(`[Server] Staff dashboard: http://localhost:${PORT}/staff`);
    });
  })
  .catch(err => {
    console.error('[MongoDB] Connection failed:', err.message);
    process.exit(1);
  });
