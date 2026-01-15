const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const { initDatabase, closeConnection } = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors()); // Enable CORS for React Native
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Todo List API is running!',
    version: '1.0.0',
    database: 'SQLite',
    endpoints: {
      auth: '/api/auth',
      tasks: '/api/tasks',
    },
  });
});

// 404 handler (will be set after routes are loaded)
let notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.path,
  });
};

// Error handler
app.use((error, req, res, next) => {
  console.error('Server error:', error);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: error.message,
  });
});

// Initialize database and start server
const startServer = async () => {
  try {
    // Initialize database first (BEFORE loading routes)
    console.log('🔄 Initializing SQLite database...');
    await initDatabase();

    // Now load routes (they need the database to be ready)
    const authRoutes = require('./routes/auth');
    const taskRoutes = require('./routes/tasks');

    // API Routes
    app.use('/api/auth', authRoutes);
    app.use('/api/tasks', taskRoutes);

    // Add 404 handler after routes
    app.use(notFoundHandler);

    // Start server
    app.listen(PORT, '0.0.0.0', () => {
      console.log('\n============================================');
      console.log('🚀 Todo List API Server Started!');
      console.log('============================================');
      console.log(`📍 Server URL: http://localhost:${PORT}`);
      console.log(`📍 Health Check: http://localhost:${PORT}/`);
      console.log('\n Available Endpoints:');
      console.log('   POST   /api/auth/login');
      console.log('   POST   /api/auth/signup');
      console.log('   POST   /api/auth/logout');
      console.log('   GET    /api/tasks');
      console.log('   POST   /api/tasks');
      console.log('   PUT    /api/tasks/:id');
      console.log('   DELETE /api/tasks/:id');
      console.log('\n Authentication:');
      console.log('   ROOT: email="root", password="123456" (hardcoded)');
      console.log('   USER: Register via /api/auth/signup or use existing account');
      console.log('\n Server is ready to accept requests!');
      console.log('============================================\n');
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🔄 Shutting down server...');
  await closeConnection();
  console.log('👋 Server stopped');
  process.exit(0);
});

// Start the server
startServer();
