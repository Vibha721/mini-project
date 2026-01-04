require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Patient = require('../models/Patient');

async function linkVibha() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const email = 'vibhagothe4@gmail.com';

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      console.error('❌ User not found:', email);
      process.exit(1);
    }

    console.log('✅ User found:', user.email, user.name);

    // Try to find a patient by name (case-insensitive, partial match)
    const searchNames = ['vibha', 'vibha gothe', 'gothe'];
    let patient = null;

    for (const searchName of searchNames) {
      patient = await Patient.findOne({
        patient_name: { $regex: new RegExp(searchName, 'i') }
      });
      if (patient) {
        console.log(`✅ Found patient matching "${searchName}":`, patient.patient_name);
        break;
      }
    }

    if (!patient) {
      // Create a patient record for Vibha with all required fields
      console.log('⚠️  No patient found. Creating new patient record...');
      patient = new Patient({
        _id: `vibha_${Date.now()}`,
        patient_name: 'Vibha Gothe',
        age: 25,
        gender: 'Female',
        diagnosis: 'Generalized Anxiety Disorder',
        admission_date: '15-01-2025',
        discharge_date: '28-01-2025',
        treatment_type: 'Cognitive Behavioral Therapy (CBT)',
        medication: 'Sertraline 50mg daily',
        session_count: 12,
        severity_level: 'Moderate',
        outcome: 'Improved',
        doctor_description: 'Patient presented with symptoms of generalized anxiety including persistent worry, restlessness, and difficulty concentrating. Patient has been responding well to CBT sessions focusing on cognitive restructuring and anxiety management techniques. Medication compliance is good with no reported side effects.',
        doctor_statement: 'Patient shows significant improvement in anxiety symptoms. Continue current treatment plan with Sertraline 50mg daily and weekly CBT sessions. Patient is encouraged to practice mindfulness exercises and maintain regular follow-ups. Progress is positive and patient is actively engaged in treatment.'
      });
      await patient.save();
      console.log('✅ Created patient record:', patient.patient_name);
    }

    // Link user to patient
    user.patientId = patient._id;
    await user.save();

    console.log('✅ Successfully linked user to patient:');
    console.log('   User:', user.email);
    console.log('   Patient:', patient.patient_name);
    console.log('   Patient ID:', patient._id);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

linkVibha();

