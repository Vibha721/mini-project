const mongoose = require('mongoose');
const User = require('./models/User');
const Patient = require('./models/Patient');
const jwt = require('jsonwebtoken');
require('dotenv').config();

async function testMedicalRecords() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const user = await User.findOne({ email: 'vibhagothe4@gmail.com' });
    if (!user) {
      console.error('❌ User not found');
      process.exit(1);
    }

    console.log('✅ User found:', user.name);
    console.log('   Patient ID:', user.patientId || 'NOT SET');

    if (user.patientId) {
      const patient = await Patient.findById(user.patientId);
      if (patient) {
        console.log('✅ Patient record found:', patient.patient_name);
        console.log('   Diagnosis:', patient.diagnosis);
      } else {
        console.error('❌ Patient record not found with ID:', user.patientId);
      }
    }

    // Generate token
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET || 'your-secret-key-here-change-in-production',
      { expiresIn: '30d' }
    );

    // Test API endpoint
    console.log('\nTesting API endpoint...');
    const fetch = require('node-fetch');
    const response = await fetch('http://localhost:5001/api/auth/medical-records', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('   Status:', response.status);

    if (response.status === 200) {
      const data = await response.json();
      console.log('✅ API endpoint working!');
      console.log('   Success:', data.success);
      console.log('   Has data:', !!data.data);
      if (data.data) {
        console.log('   Patient name:', data.data.patient_name);
      }
    } else {
      const text = await response.text();
      console.error('❌ API endpoint failed');
      console.log('   Response:', text.substring(0, 200));
      console.log('\n⚠️  The server may need to be restarted!');
      console.log('   Run: npm run dev (in the backend directory)');
    }

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

testMedicalRecords();


