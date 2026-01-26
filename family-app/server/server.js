const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const socketIO = require('socket.io');
const path = require('path');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: [
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      process.env.CLIENT_URL,
      'http://fami-live.s3-website-us-east-1.amazonaws.com',
      'https://fami-live.s3-website-us-east-1.amazonaws.com'
    ].filter(Boolean),
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// CORS Configuration
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    const allowedOrigins = [
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      'http://localhost:3001',
      process.env.CLIENT_URL,
      'http://fami-live.s3-website-us-east-1.amazonaws.com',
      'https://fami-live.s3-website-us-east-1.amazonaws.com'
    ].filter(Boolean); // Remove undefined values
    
    if (allowedOrigins.indexOf(origin) !== -1 || !origin) {
      callback(null, true);
    } else {
      console.log('CORS blocked origin:', origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['Content-Range', 'X-Content-Range'],
  preflightContinue: false,
  optionsSuccessStatus: 204
};

// Handle preflight OPTIONS requests explicitly
app.options('*', cors(corsOptions));

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically (with proper headers)
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
  setHeaders: (res, filePath) => {
    // Allow CORS for uploaded files
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET');
    // Set cache headers
    res.setHeader('Cache-Control', 'public, max-age=31536000');
  }
}));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB Connected'))
.catch(err => console.error('❌ MongoDB Connection Error:', err));

// Socket.IO Connection
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  socket.on('join-family', (familyId) => {
    socket.join(familyId);
  });
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Make io accessible to routes
app.set('io', io);

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/families', require('./routes/families'));
app.use('/api/members', require('./routes/members'));
app.use('/api/memories', require('./routes/memories'));
app.use('/api/media', require('./routes/media'));
app.use('/api/events', require('./routes/events'));
app.use('/api/invitations', require('./routes/invitations'));
app.use('/api/roles', require('./routes/roles'));
app.use('/api/video-calls', require('./routes/videoCalls'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/email', require('./routes/email'));
app.use('/api/albums', require('./routes/albums'));
app.use('/api/messages', require('./routes/messages'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/google-drive', require('./routes/googleDrive'));

// Health check route (for compatibility)
app.get('/health', (req, res) => {
  res.json({ success: true, message: 'Server is healthy' });
});

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'API is healthy' });
});

// Root route
app.get('/', (req, res) => {
  res.json({ 
    success: true,
    message: 'Fami API Server is running',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      families: '/api/families',
      members: '/api/members',
      memories: '/api/memories',
      events: '/api/events'
    }
  });
});

// Health Check (both /health and /api/health for compatibility)
app.get('/health', (req, res) => {
  res.json({ 
    success: true,
    status: 'OK', 
    message: 'API is running',
    timestamp: new Date().toISOString(),
    mongodb: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
  });
});

app.get('/api/health', (req, res) => {
  res.json({ 
    success: true,
    status: 'OK', 
    message: 'API is running',
    timestamp: new Date().toISOString(),
    mongodb: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
  });
});

// 404 handler for undefined routes (but exclude /uploads)
app.use((req, res, next) => {
  // Don't handle 404 for /uploads - let it fall through to static file serving
  if (req.path.startsWith('/uploads/')) {
    return next();
  }
  
  res.status(404).json({ 
    success: false,
    message: 'Route not found',
    path: req.path,
    method: req.method
  });
});

const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || '0.0.0.0'; // Listen on all network interfaces

server.listen(PORT, HOST, () => {
  console.log(`🚀 Server running on http://${HOST}:${PORT}`);
  console.log(`📡 Accessible from: http://localhost:${PORT} or http://your-ec2-ip:${PORT}`);
});
