const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to database (non-blocking - server will start even if DB fails)
connectDB().catch(err => {
  console.error('Failed to connect to MongoDB on startup:', err.message);
  console.warn('Server will continue without database connection');
});

// Route files
const auth = require('./routes/auth');
const quiz = require('./routes/quiz');
const chatbot = require('./routes/chatbot');
const mood = require('./routes/mood');

const app = express();

// Body parser
app.use(express.json());

// Enable CORS - allow all origins in development
app.use(cors({
  origin: true, // Allow all origins in development
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Mount routers
app.use('/api/auth', auth);
app.use('/api/quizzes', quiz);
app.use('/api/chatbot', chatbot);
app.use('/api/mood', mood);

// Base route for API testing
app.get('/', (req, res) => {
  res.json({ message: 'Mind Support API is running', routes: ['/api/auth', '/api/quizzes', '/api/chatbot'] });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  const mongoose = require('mongoose');
  const dbStatus = mongoose.connection.readyState;
  const dbStatusText = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  }[dbStatus] || 'unknown';

  res.json({
    status: 'ok',
    server: 'running',
    database: {
      status: dbStatusText,
      connected: dbStatus === 1
    },
    timestamp: new Date().toISOString()
  });
});

// Debug route to check if medical-records route exists
app.get('/api/debug/routes', (req, res) => {
  res.json({ 
    message: 'Debug: Checking routes',
    authRoutes: ['/register', '/login', '/me', '/medical-records', '/link-patient'],
    timestamp: new Date().toISOString()
  });
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});