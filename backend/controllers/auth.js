const User = require('../models/User');
const Patient = require('../models/Patient');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ 
        success: false, 
        message: 'User already exists' 
      });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password
    });

    sendTokenResponse(user, 201, res);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate email & password
    if (!email || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide an email and password' 
      });
    }

    // Check for user
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      console.log(`[Login] User not found: ${email}`);
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }

    console.log(`[Login] User found: ${user.email}, checking password...`);
    
    // Check if password matches
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      console.log(`[Login] Password mismatch for: ${email}`);
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }

    console.log(`[Login] ✅ Successful login for: ${email}`);

    sendTokenResponse(user, 200, res);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get medical records for current user
// @route   GET /api/auth/medical-records
// @access  Private
exports.getMedicalRecords = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if user has a patientId
    if (!user.patientId) {
      // Try to find a patient by name matching the user's name
      const userName = user.name.toLowerCase();
      const nameParts = userName.split(' ');
      const firstName = nameParts[0];
      
      // Search for patient with matching first name
      const patient = await Patient.findOne({
        patient_name: { $regex: new RegExp(firstName, 'i') }
      });
      
      if (patient) {
        // Auto-link the patient to the user
        user.patientId = patient._id;
        await user.save();
        console.log(`Auto-linked user ${user.name} to patient ${patient.patient_name}`);
        
        // Convert Mongoose document to plain object
        const patientData = patient.toObject ? patient.toObject() : patient;
        
        return res.status(200).json({
          success: true,
          data: patientData,
          message: 'Medical records found and linked automatically'
        });
      }
      
      return res.status(200).json({
        success: true,
        data: null,
        message: 'No medical records found. Please contact support to link your account.'
      });
    }

    // Fetch patient data
    const patient = await Patient.findById(user.patientId);
    
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Medical records not found'
      });
    }

    // Convert Mongoose document to plain object
    const patientData = patient.toObject ? patient.toObject() : patient;

    res.status(200).json({
      success: true,
      data: patientData
    });
  } catch (error) {
    console.error('GetMedicalRecords error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Link patient record to user by name
// @route   POST /api/auth/link-patient
// @access  Private
exports.linkPatientByName = async (req, res) => {
  try {
    const { patientName } = req.body;
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!patientName) {
      return res.status(400).json({
        success: false,
        message: 'Patient name is required'
      });
    }

    // Search for patient by name (case-insensitive, partial match)
    const patient = await Patient.findOne({
      patient_name: { $regex: new RegExp(patientName, 'i') }
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: `No patient record found matching "${patientName}"`
      });
    }

    // Link patient to user
    user.patientId = patient._id;
    await user.save();

    // Convert Mongoose document to plain object
    const patientData = patient.toObject ? patient.toObject() : patient;

    res.status(200).json({
      success: true,
      message: `Successfully linked to patient record: ${patient.patient_name}`,
      data: patientData
    });
  } catch (error) {
    console.error('LinkPatientByName error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Get token from model, create cookie and send response
const sendTokenResponse = (user, statusCode, res) => {
  // Create token
  const token = user.getSignedJwtToken();

  res.status(statusCode).json({
    success: true,
    token
  });
};