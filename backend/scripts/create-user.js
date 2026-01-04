const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

async function createUser() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    const email = process.argv[2] || '1by23cs265@bmsit.in';
    const password = process.argv[3] || 'test123';
    const name = process.argv[4] || 'User';
    
    // Check if user exists
    let user = await User.findOne({ email });
    
    if (user) {
      console.log('User already exists:', user.email);
      console.log('Resetting password...');
      user.password = password;
      await user.save();
      console.log('✅ Password reset successfully!');
    } else {
      // Create new user
      user = new User({
        name: name,
        email: email,
        password: password
      });
      await user.save();
      console.log('✅ User created successfully!');
    }

    console.log('\nLogin credentials:');
    console.log('  Email:', email);
    console.log('  Password:', password);

    await mongoose.connection.close();
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

createUser();


