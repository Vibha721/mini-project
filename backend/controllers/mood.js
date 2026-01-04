const Mood = require('../models/Mood');

// @desc    Log a mood entry
// @route   POST /api/mood
// @access  Private
exports.logMood = async (req, res) => {
  try {
    const { mood, notes } = req.body;

    // Validate mood value
    if (!mood || mood < 1 || mood > 10) {
      return res.status(400).json({
        success: false,
        message: 'Mood value must be between 1 and 10'
      });
    }

    // Check if user already logged mood today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const existingEntry = await Mood.findOne({
      user: req.user.id,
      date: {
        $gte: today,
        $lt: tomorrow
      }
    });

    if (existingEntry) {
      // Update existing entry
      existingEntry.mood = mood;
      existingEntry.notes = notes || '';
      await existingEntry.save();

      return res.status(200).json({
        success: true,
        message: 'Mood updated successfully',
        data: existingEntry
      });
    }

    // Create new entry
    const moodEntry = await Mood.create({
      user: req.user.id,
      mood,
      notes: notes || '',
      date: new Date()
    });

    res.status(201).json({
      success: true,
      message: 'Mood logged successfully',
      data: moodEntry
    });
  } catch (error) {
    console.error('Error logging mood:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get user's mood entries
// @route   GET /api/mood
// @access  Private
exports.getMoods = async (req, res) => {
  try {
    const { limit = 30, startDate, endDate } = req.query;

    const query = { user: req.user.id };

    // Add date range if provided
    if (startDate || endDate) {
      query.date = {};
      if (startDate) {
        query.date.$gte = new Date(startDate);
      }
      if (endDate) {
        query.date.$lte = new Date(endDate);
      }
    }

    const moods = await Mood.find(query)
      .sort('-date')
      .limit(parseInt(limit));

    // Calculate statistics
    const totalEntries = moods.length;
    const averageMood = totalEntries > 0
      ? moods.reduce((sum, entry) => sum + entry.mood, 0) / totalEntries
      : 0;

    // Get streak (consecutive days with entries)
    let streak = 0;
    if (moods.length > 0) {
      const sortedMoods = [...moods].sort((a, b) => b.date - a.date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      let currentDate = new Date(today);
      for (const mood of sortedMoods) {
        const moodDate = new Date(mood.date);
        moodDate.setHours(0, 0, 0, 0);
        
        if (moodDate.getTime() === currentDate.getTime()) {
          streak++;
          currentDate.setDate(currentDate.getDate() - 1);
        } else if (moodDate.getTime() < currentDate.getTime()) {
          break;
        }
      }
    }

    // Get best day
    const bestDay = moods.length > 0
      ? moods.reduce((best, current) => current.mood > best.mood ? current : best, moods[0])
      : null;

    res.status(200).json({
      success: true,
      count: moods.length,
      data: moods,
      statistics: {
        totalEntries,
        averageMood: Math.round(averageMood * 10) / 10,
        streak,
        bestDay: bestDay ? {
          date: bestDay.date,
          mood: bestDay.mood
        } : null
      }
    });
  } catch (error) {
    console.error('Error fetching moods:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get mood statistics
// @route   GET /api/mood/stats
// @access  Private
exports.getMoodStats = async (req, res) => {
  try {
    const { days = 7 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));
    startDate.setHours(0, 0, 0, 0);

    const moods = await Mood.find({
      user: req.user.id,
      date: { $gte: startDate }
    }).sort('date');

    const averageMood = moods.length > 0
      ? moods.reduce((sum, entry) => sum + entry.mood, 0) / moods.length
      : 0;

    // Calculate streak
    let streak = 0;
    if (moods.length > 0) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      let currentDate = new Date(today);
      
      const sortedMoods = [...moods].sort((a, b) => b.date - a.date);
      for (const mood of sortedMoods) {
        const moodDate = new Date(mood.date);
        moodDate.setHours(0, 0, 0, 0);
        
        if (moodDate.getTime() === currentDate.getTime()) {
          streak++;
          currentDate.setDate(currentDate.getDate() - 1);
        } else if (moodDate.getTime() < currentDate.getTime()) {
          break;
        }
      }
    }

    // Get best day
    const bestDay = moods.length > 0
      ? moods.reduce((best, current) => current.mood > best.mood ? current : best, moods[0])
      : null;

    res.status(200).json({
      success: true,
      data: {
        averageMood: Math.round(averageMood * 10) / 10,
        streak,
        totalEntries: moods.length,
        bestDay: bestDay ? {
          date: bestDay.date,
          mood: bestDay.mood
        } : null,
        chartData: moods.map(entry => {
          const date = new Date(entry.date);
          const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
          const formattedDate = `${monthNames[date.getMonth()]} ${date.getDate()}`;
          return {
            date: formattedDate,
            dateISO: entry.date.toISOString().split('T')[0],
            mood: entry.mood,
            label: entry.mood >= 8 ? 'Excellent' : entry.mood >= 6 ? 'Good' : entry.mood >= 4 ? 'Okay' : 'Low'
          };
        })
      }
    });
  } catch (error) {
    console.error('Error fetching mood stats:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

