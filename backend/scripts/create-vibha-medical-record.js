const mongoose = require('mongoose');
const Patient = require('../models/Patient');
require('dotenv').config();

async function createVibhaMedicalRecord() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB\n');

    // Check if patient already exists
    let vibha = await Patient.findOne({ patient_name: /vibha/i });
    
    if (vibha) {
      console.log('⚠️  Patient record already exists for Vibha');
      console.log('  ID:', vibha._id);
      console.log('  Name:', vibha.patient_name);
      console.log('\nUpdating existing record with comprehensive information...\n');
      
      // Update existing record
      vibha.patient_name = 'Vibha Gothe';
      vibha.age = 25;
      vibha.gender = 'Female';
      vibha.diagnosis = 'Generalized Anxiety Disorder';
      vibha.admission_date = '15-01-2025';
      vibha.discharge_date = '28-01-2025';
      vibha.treatment_type = 'Cognitive Behavioral Therapy (CBT)';
      vibha.medication = 'Sertraline 50mg daily';
      vibha.session_count = 12;
      vibha.severity_level = 'Moderate';
      vibha.outcome = 'Improved';
      vibha.doctor_description = 'Patient presented with symptoms of generalized anxiety including persistent worry, restlessness, and difficulty concentrating. Patient has been responding well to CBT sessions focusing on cognitive restructuring and anxiety management techniques. Medication compliance is good with no reported side effects.';
      vibha.doctor_statement = 'Patient shows significant improvement in anxiety symptoms. Continue current treatment plan with Sertraline 50mg daily and weekly CBT sessions. Patient is encouraged to practice mindfulness exercises and maintain regular follow-ups. Progress is positive and patient is actively engaged in treatment.';
      
      await vibha.save();
      console.log('✅ Updated Vibha medical record\n');
    } else {
      // Create new patient record
      console.log('Creating new medical record for Vibha...\n');
      vibha = new Patient({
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
      
      await vibha.save();
      console.log('✅ Created new medical record for Vibha\n');
    }

    // Display the record
    console.log('📋 Medical Record Details:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Patient ID:', vibha._id);
    console.log('Name:', vibha.patient_name);
    console.log('Age:', vibha.age, 'years old');
    console.log('Gender:', vibha.gender);
    console.log('Diagnosis:', vibha.diagnosis);
    console.log('Severity Level:', vibha.severity_level);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Admission Date:', vibha.admission_date);
    console.log('Discharge Date:', vibha.discharge_date);
    console.log('Treatment Type:', vibha.treatment_type);
    console.log('Medication:', vibha.medication);
    console.log('Sessions Completed:', vibha.session_count);
    console.log('Treatment Outcome:', vibha.outcome);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Doctor\'s Description:');
    console.log(vibha.doctor_description);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Doctor\'s Statement:');
    console.log(vibha.doctor_statement);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // Link to user account if it exists
    const User = require('../models/User');
    const user = await User.findOne({ email: 'vibhagothe4@gmail.com' });
    if (user) {
      if (user.patientId !== vibha._id) {
        user.patientId = vibha._id;
        await user.save();
        console.log('✅ Linked user account to Vibha patient record');
      } else {
        console.log('✅ User account already linked to this patient record');
      }
    } else {
      console.log('ℹ️  No user account found. Create an account to link to this record.');
    }

    console.log('\n✅ Medical record ready! You can now access it in the Medical Records section.');

    await mongoose.connection.close();
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

createVibhaMedicalRecord();


