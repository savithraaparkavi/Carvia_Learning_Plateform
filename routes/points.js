const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

// In-memory storage for demo purposes (would be database in production)
const userStreaks = {};
const userLastActivity = {};

// Get user points
router.get('/user/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;

    // Get or initialize streak data
    if (!userStreaks[userId]) {
      userStreaks[userId] = {
        currentStreak: Math.floor(Math.random() * 7) + 1, // 1-7 days
        longestStreak: Math.floor(Math.random() * 14) + 7, // 7-21 days
        lastActivityDate: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      };
    }

    // In a real application, this would fetch from database
    // For now, we'll generate realistic points data
    const pointsData = {
      userId: userId,
      totalPoints: Math.floor(Math.random() * 5000) + 1000, // 1000-6000 points
      level: Math.floor(Math.random() * 10) + 1, // Level 1-10
      streak: userStreaks[userId],
      pointsBreakdown: {
        quizzes: Math.floor(Math.random() * 2000) + 500,
        courses: Math.floor(Math.random() * 1500) + 300,
        assignments: Math.floor(Math.random() * 1000) + 200,
        projects: Math.floor(Math.random() * 800) + 100,
        attendance: Math.floor(Math.random() * 500) + 50,
        participation: Math.floor(Math.random() * 300) + 25
      },
      recentActivities: generateRecentActivities(),
      achievements: generateAchievements(),
      nextLevelPoints: calculateNextLevelPoints(),
      lastUpdated: new Date().toISOString()
    };

    res.json(pointsData);
  } catch (error) {
    console.error('Points fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch points data' });
  }
});

// Award points for completed activity
router.post('/award/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;
    const { activityType, score, maxScore, bonus = 0 } = req.body;

    // Initialize streak data if not exists
    if (!userStreaks[userId]) {
      userStreaks[userId] = {
        currentStreak: 0,
        longestStreak: 0,
        lastActivityDate: null
      };
    }

    // Update streak logic
    const today = new Date().toISOString().split('T')[0];
    const lastActivity = userStreaks[userId].lastActivityDate;
    let streakBonus = 0;

    if (!lastActivity) {
      // First activity
      userStreaks[userId].currentStreak = 1;
      userStreaks[userId].lastActivityDate = today;
    } else if (lastActivity === today) {
      // Already active today, no streak change
    } else {
      const lastActivityDate = new Date(lastActivity);
      const todayDate = new Date(today);
      const daysDiff = Math.floor((todayDate - lastActivityDate) / (1000 * 60 * 60 * 24));

      if (daysDiff === 1) {
        // Consecutive day
        userStreaks[userId].currentStreak += 1;
        streakBonus = Math.min(userStreaks[userId].currentStreak * 5, 50); // Up to 50 bonus points
      } else if (daysDiff > 1) {
        // Streak broken
        userStreaks[userId].currentStreak = 1;
      }

      userStreaks[userId].lastActivityDate = today;
    }

    // Update longest streak
    if (userStreaks[userId].currentStreak > userStreaks[userId].longestStreak) {
      userStreaks[userId].longestStreak = userStreaks[userId].currentStreak;
    }

    // Calculate points based on performance
    let basePoints = 0;
    let multiplier = 1;

    switch (activityType) {
      case 'quiz':
        basePoints = Math.floor((score / maxScore) * 100);
        multiplier = score >= maxScore * 0.9 ? 2 : score >= maxScore * 0.8 ? 1.5 : 1;
        break;
      case 'course':
        basePoints = 50;
        multiplier = 1.2;
        break;
      case 'assignment':
        basePoints = Math.floor((score / maxScore) * 75);
        multiplier = score >= maxScore * 0.85 ? 1.3 : 1;
        break;
      case 'project':
        basePoints = Math.floor((score / maxScore) * 200);
        multiplier = score >= maxScore * 0.9 ? 1.5 : 1;
        break;
      case 'attendance':
        basePoints = 10;
        multiplier = 1;
        break;
      default:
        basePoints = 25;
        multiplier = 1;
    }

    const totalPoints = Math.floor((basePoints * multiplier) + bonus + streakBonus);

    // In a real application, this would update the database
    console.log(`Awarded ${totalPoints} points to user ${userId} for ${activityType} (score: ${score}/${maxScore}, streak bonus: ${streakBonus})`);

    res.json({
      success: true,
      pointsAwarded: totalPoints,
      streakBonus: streakBonus,
      currentStreak: userStreaks[userId].currentStreak,
      activityType: activityType,
      newTotal: 0, // Would be calculated from DB
      message: streakBonus > 0
        ? `Earned ${totalPoints} points for completing ${activityType}! (+${streakBonus} streak bonus)`
        : `Earned ${totalPoints} points for completing ${activityType}!`
    });
  } catch (error) {
    console.error('Points award error:', error);
    res.status(500).json({ error: 'Failed to award points' });
  }
});

// Get leaderboard
router.get('/leaderboard', auth, async (req, res) => {
  try {
    // Generate mock leaderboard data
    const leaderboard = [];
    for (let i = 1; i <= 10; i++) {
      leaderboard.push({
        rank: i,
        userId: `user${i}`,
        name: `Student ${i}`,
        points: Math.floor(Math.random() * 3000) + 2000 - (i * 100),
        level: Math.floor(Math.random() * 8) + 3
      });
    }

    // Sort by points descending
    leaderboard.sort((a, b) => b.points - a.points);

    res.json({
      leaderboard: leaderboard,
      userRank: Math.floor(Math.random() * 50) + 1
    });
  } catch (error) {
    console.error('Leaderboard fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

// Helper functions
function generateRecentActivities() {
  const activities = [
    { type: 'quiz', description: 'Completed HTML Quiz', points: 85, date: new Date(Date.now() - 1000 * 60 * 30).toISOString() },
    { type: 'course', description: 'Finished CSS Course', points: 60, date: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString() },
    { type: 'assignment', description: 'Submitted JavaScript Assignment', points: 45, date: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString() },
    { type: 'attendance', description: 'Perfect Attendance Week', points: 50, date: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString() },
    { type: 'project', description: 'Completed Mini Project', points: 120, date: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString() }
  ];

  return activities.slice(0, Math.floor(Math.random() * 3) + 3);
}

function generateAchievements() {
  const allAchievements = [
    { name: 'Quiz Master', description: 'Score 100% on 5 quizzes', icon: '🎯', unlocked: Math.random() > 0.5 },
    { name: 'Course Completer', description: 'Complete 10 courses', icon: '📚', unlocked: Math.random() > 0.6 },
    { name: 'Perfect Attendance', description: '100% attendance for a month', icon: '📅', unlocked: Math.random() > 0.4 },
    { name: 'Project Pro', description: 'Complete 5 projects', icon: '🚀', unlocked: Math.random() > 0.7 },
    { name: 'Speed Learner', description: 'Complete a course in record time', icon: '⚡', unlocked: Math.random() > 0.8 },
    { name: 'Helpful Peer', description: 'Help 10 fellow students', icon: '🤝', unlocked: Math.random() > 0.9 }
  ];

  return allAchievements.filter(achievement => achievement.unlocked);
}

function calculateNextLevelPoints(currentLevel) {
  // Simple level progression: each level requires 1000 more points than the last
  return (currentLevel || 1) * 1000;
}

module.exports = router;