const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  logMood,
  getMoods,
  getMoodStats
} = require('../controllers/mood');

router.route('/')
  .post(protect, logMood)
  .get(protect, getMoods);

router.route('/stats')
  .get(protect, getMoodStats);

module.exports = router;

