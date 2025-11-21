const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

async function resetPassword() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    const email = 'vibhagothe4@gmail.com';
    const newPassword = 'test123';
    
    const user = await User.findOne({ email });
    
    if (!user) {
      console.log('❌ User not found');
      process.exit(1);
    }

    console.log('Found user:', user.name);
    console.log('Resetting password to: test123');
    
    // Set password directly (will be hashed by pre-save hook)
    user.password = newPassword;
    await user.save();
    
    console.log('✅ Password reset successfully!');
    console.log('\nYou can now login with:');
    console.log('  Email:', email);
    console.log('  Password: test123');

    await mongoose.connection.close();
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

resetPassword();

