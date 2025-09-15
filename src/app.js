const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const zestRoutes = require('./routes/zests');
const interactionRoutes = require('./routes/interactions');
const socialRoutes = require('./routes/social');
const trendsRoutes = require('./routes/trends');
const advancedRoutes = require('./routes/advanced'); 
const searchRoutes = require('./routes/search'); 

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/x-clone')
  .then(() => console.log('✅ MongoDB connected successfully'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

mongoose.connection.on('connected', async () => {
  // Optional: Clean up any invalid follower/following references
  try {
    const User = require('./models/user');
    
    await User.updateMany(
      {},
      { 
        $pull: { 
          followers: { $exists: false },
          following: { $exists: false }
        }
      }
    );
    console.log('✅ Cleaned up invalid references');
  } catch (cleanupError) {
    console.log('ℹ️ No cleanup needed or cleanup failed:', cleanupError.message);
  }
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/posts', zestRoutes);
app.use('/api/posts', interactionRoutes);
app.use('/api', socialRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/trends', trendsRoutes);
app.use('/uploads', express.static('uploads'));
// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ message: '🚀 X Clone Backend is running!', timestamp: new Date() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Endpoint not found' });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ message: 'Internal server error' });
});

module.exports = app;