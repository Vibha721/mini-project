const mongoose = require('mongoose');
const Patient = require('../models/Patient');
require('dotenv').config();

async function createVibhaPatient() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Check if patient already exists
    const existing = await Patient.findOne({ patient_name: /vibha/i });
    if (existing) {
      console.log('Patient record already exists for Vibha:');
      console.log('Patient ID:', existing._id);
      console.log('Patient Name:', existing.patient_name);
      await mongoose.connection.close();
      return;
    }

    // Create new patient record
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
      doctor_description: 'Patient showing good progress with CBT therapy and medication management. Responding well to treatment.',
      doctor_statement: 'Continue current treatment plan. Patient responding well to therapy. Regular follow-ups recommended.'
    });

    await newPatient.save();
    console.log('✅ Created patient record for Vibha Gothe');
    console.log('Patient ID:', newPatient._id);
    console.log('Patient Name:', newPatient.patient_name);
    console.log('\nYou can now link this patient to your user account by:');
    console.log('1. Going to the Medical Records page');
    console.log('2. Searching for "Vibha" or "Vibha Gothe"');
    console.log('3. The system will auto-link if your account name matches');

    await mongoose.connection.close();
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

createVibhaPatient();


