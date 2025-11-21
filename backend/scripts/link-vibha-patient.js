const mongoose = require('mongoose');
const User = require('../models/User');
const Patient = require('../models/Patient');
require('dotenv').config();

async function linkVibhaPatient() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB\n');

    // Find Vibha patient record
    const vibhaPatient = await Patient.findOne({ patient_name: /vibha/i });
    if (!vibhaPatient) {
      console.log('❌ Vibha patient record not found. Creating it...');
      // Create it if it doesn't exist
      const newPatient = new Patient({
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
      await newPatient.save();
      console.log('✅ Created Vibha patient record\n');
      vibhaPatient = newPatient;
    } else {
      console.log('✅ Found Vibha patient record:');
      console.log('   Patient ID:', vibhaPatient._id);
      console.log('   Name:', vibhaPatient.patient_name);
    }

    // Find all users
    const users = await User.find({});
    console.log(`\nFound ${users.length} user(s) in database:`);
    
    if (users.length === 0) {
      console.log('\n⚠️  No users found. You need to:');
      console.log('1. Register/Login to create a user account');
      console.log('2. Then run this script again to link your account');
      console.log('\nOr provide your email to link directly:');
      console.log('Usage: node scripts/link-vibha-patient.js <email>');
      await mongoose.connection.close();
      return;
    }

    // If email provided as argument, link that specific user
    const emailArg = process.argv[2];
    if (emailArg) {
      const user = await User.findOne({ email: emailArg });
      if (user) {
        user.patientId = vibhaPatient._id;
        await user.save();
        console.log(`\n✅ Linked user "${user.name}" (${user.email}) to Vibha patient record`);
        console.log('   You can now access medical records!');
      } else {
        console.log(`\n❌ User with email "${emailArg}" not found`);
        console.log('Available users:');
        users.forEach(u => console.log(`  - ${u.name} (${u.email})`));
      }
    } else {
      // Link all users or first user
      console.log('\nLinking users to Vibha patient record...');
      for (const user of users) {
        if (!user.patientId) {
          user.patientId = vibhaPatient._id;
          await user.save();
          console.log(`✅ Linked user "${user.name}" (${user.email}) to Vibha patient record`);
        } else {
          console.log(`⚠️  User "${user.name}" already has patient ID: ${user.patientId}`);
        }
      }
      console.log('\n✅ Done! You can now access medical records.');
    }

    await mongoose.connection.close();
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

linkVibhaPatient();


