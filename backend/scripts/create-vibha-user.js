require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

async function createUser() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const email = 'vibhagothe4@gmail.com';
    const password = 'test123';
    const name = 'Vibha Gothe';

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log('User already exists:', email);
      // Reset password
      existingUser.password = password;
      await existingUser.save();
      console.log('✅ Password reset for:', email);
      process.exit(0);
    }

    // Create new user
    const user = await User.create({
      name,
      email,
      password
    });

    console.log('✅ User created successfully:');
    console.log('   Email:', user.email);
    console.log('   Name:', user.name);
    console.log('   Password: test123');
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

createUser();

