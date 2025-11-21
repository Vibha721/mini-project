const mongoose = require('mongoose');
const User = require('../models/User');
const Patient = require('../models/Patient');
require('dotenv').config();

async function createAndLinkVibha() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB\n');

    // Find or create Vibha patient
    let vibhaPatient = await Patient.findOne({ patient_name: /vibha/i });
    if (!vibhaPatient) {
      console.log('Creating Vibha patient record...');
      vibhaPatient = new Patient({
        _id: `vibha_${Date.now()}`,
        patient_name: 'Vibha Gothe',
        age: 25,
        gender: 'Female',
        diagnosis: 'Generalized Anxiety Disorder',
        admission_date: '01-01-2025',
        discharge_date: '15-01-2025',
        treatment_type: 'CBT',
        medication: 'Sertraline',
        session_count: 12,
        severity_level: 'Moderate',
        outcome: 'Improved',
        doctor_description: 'Patient showing good progress with CBT therapy and medication management.',
        doctor_statement: 'Continue current treatment plan. Patient responding well to therapy.'
      });
      await vibhaPatient.save();
      console.log('✅ Created Vibha patient record\n');
    } else {
      console.log('✅ Found Vibha patient record\n');
    }

    // Check if user exists
    const email = 'vibhagothe4@gmail.com';
    let user = await User.findOne({ email });
    
    if (user) {
      console.log('User account found:', user.name);
      if (user.patientId) {
        console.log('Already linked to patient:', user.patientId);
      } else {
        user.patientId = vibhaPatient._id;
        await user.save();
        console.log('✅ Linked user account to Vibha patient record');
      }
    } else {
      // Create new user
      console.log('Creating new user account...');
      user = new User({
        name: 'Vibha Gothe',
        email: email,
        password: 'test123' // Will be hashed by pre-save hook
      });
      await user.save();
      console.log('✅ Created user account:', user.email);
      
      // Link to patient
      user.patientId = vibhaPatient._id;
      await user.save();
      console.log('✅ Linked user account to Vibha patient record');
    }

    console.log('\n✅ Setup Complete!');
    console.log('You can now login with:');
    console.log('  Email:', email);
    console.log('  Password: test123');
    console.log('\nYour medical records are now linked and accessible!');

    await mongoose.connection.close();
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

createAndLinkVibha();


