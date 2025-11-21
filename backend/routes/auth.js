const express = require('express');
const router = express.Router();
const { register, login, getMe, getMedicalRecords, linkPatientByName } = require('../controllers/auth');
const { protect } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.get('/medical-records', protect, getMedicalRecords);
router.post('/link-patient', protect, linkPatientByName);

// Test route to verify router is working
router.get('/test', (req, res) => {
  res.json({ message: 'Auth router is working', routes: ['/register', '/login', '/me', '/medical-records', '/link-patient'] });
});

module.exports = router;