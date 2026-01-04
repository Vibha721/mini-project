const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Check if already connected
    if (mongoose.connection.readyState === 1) {
      console.log('MongoDB already connected');
      return;
    }

    // Check if connection string exists
    if (!process.env.MONGODB_URI) {
      console.error('❌ MONGODB_URI is not set in environment variables');
      console.warn('⚠️  Server will continue without MongoDB connection');
      return;
    }

    // Set connection options
    const options = {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
      socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
    };

    const conn = await mongoose.connect(process.env.MONGODB_URI, options);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📊 Database: ${conn.connection.name}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    
    // Provide helpful error messages
    if (error.message.includes('ENOTFOUND') || error.message.includes('querySrv')) {
      console.error('💡 DNS resolution failed. Check:');
      console.error('   1. Internet connection');
      console.error('   2. MongoDB Atlas cluster is active (not paused)');
      console.error('   3. Connection string is correct');
    } else if (error.message.includes('authentication failed')) {
      console.error('💡 Authentication failed. Check:');
      console.error('   1. MongoDB username and password are correct');
      console.error('   2. Database user has proper permissions');
    } else if (error.message.includes('timeout')) {
      console.error('💡 Connection timeout. Check:');
      console.error('   1. Network connectivity');
      console.error('   2. MongoDB Atlas IP whitelist (should allow all IPs or your current IP)');
    }
    
    console.warn('⚠️  Server will continue without MongoDB connection');
    console.warn('⚠️  Some features may not work properly');
    // Don't exit - let server continue without DB
  }
};

// Handle connection events
mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB connection error:', err.message);
});

mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  MongoDB disconnected');
});

mongoose.connection.on('reconnected', () => {
  console.log('✅ MongoDB reconnected');
});

module.exports = connectDB;