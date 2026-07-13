const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

// Get user progress data
router.get('/user/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;

    // In a real application, this would fetch from database
    // For now, we'll generate realistic progress data
    const progressData = {
      userId: userId,
      overall: {
        attendance: Math.floor(Math.random() * 40) + 60, // 60-100%
        assignments: Math.floor(Math.random() * 30) + 70, // 70-100%
        tests: Math.floor(Math.random() * 35) + 65, // 65-100%
        projects: Math.floor(Math.random() * 25) + 75, // 75-100%
        participation: Math.floor(Math.random() * 20) + 80 // 80-100%
      },
      courses: {
        html: Math.floor(Math.random() * 40) + 60,
        css: Math.floor(Math.random() * 35) + 65,
        javascript: Math.floor(Math.random() * 30) + 70,
        python: Math.floor(Math.random() * 25) + 75,
        sql: Math.floor(Math.random() * 20) + 80
      },
      skills: {
        problemSolving: Math.floor(Math.random() * 30) + 70,
        communication: Math.floor(Math.random() * 25) + 75,
        teamwork: Math.floor(Math.random() * 20) + 80,
        creativity: Math.floor(Math.random() * 35) + 65,
        leadership: Math.floor(Math.random() * 40) + 60
      },
      lastUpdated: new Date().toISOString(),
      aiRemarks: generateAIRemarks()
    };

    res.json(progressData);
  } catch (error) {
    console.error('Progress fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch progress data' });
  }
});

// Update user progress (for when they complete courses/activities)
router.post('/update/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;
    const { type, courseId, score } = req.body;

    // In a real application, this would update the database
    // For now, we'll just acknowledge the update
    console.log(`Progress update for user ${userId}: ${type} - ${courseId} - ${score}`);

    res.json({
      success: true,
      message: 'Progress updated successfully',
      updatedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('Progress update error:', error);
    res.status(500).json({ error: 'Failed to update progress' });
  }
});

// Generate AI remarks based on performance
function generateAIRemarks() {
  const remarks = [
    {
      performance: "Excellent performance! You're excelling in all areas.",
      tip: "Keep up the great work and consider taking on leadership roles in group projects."
    },
    {
      performance: "Good progress! You're performing well overall.",
      tip: "Focus on improving your test performance by practicing more regularly."
    },
    {
      performance: "Solid foundation! You're building good skills.",
      tip: "Consider joining study groups to improve your understanding of complex topics."
    },
    {
      performance: "Making progress! Keep pushing forward.",
      tip: "Work on time management to complete assignments more efficiently."
    },
    {
      performance: "Building momentum! You're on the right track.",
      tip: "Seek help from tutors for challenging subjects to accelerate your learning."
    }
  ];

  return remarks[Math.floor(Math.random() * remarks.length)];
}

module.exports = router;