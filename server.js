const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();

// Security middleware
app.use(helmet());

const allowedOrigins = [
  process.env.FRONTEND_URL,
  'http://localhost:3000',
  'http://localhost:5000',
  'null'
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files
app.use(express.static('public'));

let dbConnected = false;

// Database connection with timeout
const mongooseOptions = {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 3000,
  connectTimeoutMS: 3000
};

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/carvia', mongooseOptions)
  .then(() => {
    dbConnected = true;
    console.log('✅ MongoDB connected');
  })
  .catch(err => {
    console.warn('⚠️  MongoDB connection failed:', err.message);
    console.log('💡 Tip: Install MongoDB or configure MONGODB_URI in .env');
    console.log('🔧 Running in DEMO mode - API will respond with mock data');
    dbConnected = false;
  });

// Routes
if (dbConnected) {
  app.use('/api/auth', require('./routes/auth'));
  app.use('/api/career', require('./routes/career'));
  app.use('/api/resume', require('./routes/resume'));
  app.use('/api/ai', require('./routes/ai'));
  app.use('/api/progress', require('./routes/progress'));
  app.use('/api/points', require('./routes/points'));
} else {
  // Demo/mock routes when database is unavailable
  const demoUsers = {};
  const demoProgress = {};
  const demoPoints = {};

  app.post('/api/auth/register', express.json(), (req, res) => {
    const { name, email, password, userType } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password required' });
    }
    if (demoUsers[email]) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }
    const userId = `user_${Date.now()}`;
    const token = require('jsonwebtoken').sign({ id: userId }, process.env.JWT_SECRET || 'demo_secret');
    demoUsers[email] = { id: userId, name, email, password, userType, token };
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: { id: userId, name, email, userType }
    });
  });
  
  app.post('/api/auth/login', express.json(), (req, res) => {
    const { email, password } = req.body;
    const user = demoUsers[email];
    if (!user || user.password !== password) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    res.json({
      success: true,
      message: 'Login successful',
      token: user.token,
      user: { id: user.id, name: user.name, email: user.email, userType: user.userType }
    });
  });
  
  app.get('/api/auth/me', (req, res) => {
    res.json({ success: true, data: { message: 'Demo mode - database not available' } });
  });

  app.post('/api/auth/check-email', express.json(), (req, res) => {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, exists: false, message: 'Email required' });
    }
    const exists = !!demoUsers[email];
    res.json({
      success: true,
      exists: exists,
      message: exists ? 'Email already registered' : 'Email available'
    });
  });
  
  app.post('/api/career/assess', (req, res) => {
    res.json({ success: true, message: 'Demo mode', data: { score: 75, recommendations: [] } });
  });
  
  app.post('/api/ai/chat', (req, res) => {
    res.json({ success: true, response: 'Demo mode - AI not available. Please set up MongoDB and OpenAI.' });
  });

  // Demo progress route
  app.get('/api/progress/user/:userId', (req, res) => {
    const { userId } = req.params;
    const progressData = {
      userId: userId,
      overall: {
        attendance: Math.floor(Math.random() * 40) + 60,
        assignments: Math.floor(Math.random() * 30) + 70,
        tests: Math.floor(Math.random() * 35) + 65,
        projects: Math.floor(Math.random() * 25) + 75,
        participation: Math.floor(Math.random() * 20) + 80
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
      aiRemarks: {
        performance: "Good progress! You're performing well overall.",
        tip: "Focus on improving your test performance by practicing more regularly."
      }
    };
    res.json(progressData);
  });

  // Demo points routes
  app.get('/api/points/user/:userId', (req, res) => {
    const { userId } = req.params;

    if (!demoPoints[userId]) {
      demoPoints[userId] = {
        totalPoints: Math.floor(Math.random() * 5000) + 1000,
        level: Math.floor(Math.random() * 10) + 1,
        streak: {
          currentStreak: Math.floor(Math.random() * 7) + 1,
          longestStreak: Math.floor(Math.random() * 14) + 7,
          lastActivityDate: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        },
        pointsBreakdown: {
          quizzes: Math.floor(Math.random() * 2000) + 500,
          courses: Math.floor(Math.random() * 1500) + 300,
          assignments: Math.floor(Math.random() * 1000) + 200,
          projects: Math.floor(Math.random() * 800) + 100,
          attendance: Math.floor(Math.random() * 500) + 50,
          participation: Math.floor(Math.random() * 300) + 25
        },
        recentActivities: [
          { type: 'quiz', description: 'Completed HTML Quiz', points: 85, date: new Date(Date.now() - 1000 * 60 * 30).toISOString() },
          { type: 'course', description: 'Finished CSS Course', points: 60, date: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString() }
        ],
        achievements: [
          { name: 'Quiz Master', description: 'Score 100% on 5 quizzes', icon: '🎯', unlocked: true },
          { name: 'Course Completer', description: 'Complete 10 courses', icon: '📚', unlocked: false }
        ],
        nextLevelPoints: 5000,
        lastUpdated: new Date().toISOString()
      };
    }

    const stored = demoPoints[userId];
    res.json({ userId: userId, ...stored });
  });

  app.post('/api/points/award/:userId', (req, res) => {
    const { userId } = req.params;
    const { activityType, score, maxScore } = req.body;

    if (!demoPoints[userId]) {
      demoPoints[userId] = {
        totalPoints: Math.floor(Math.random() * 5000) + 1000,
        level: Math.floor(Math.random() * 10) + 1,
        streak: {
          currentStreak: 0,
          longestStreak: 0,
          lastActivityDate: null
        }
      };
    }

    const today = new Date().toISOString().split('T')[0];
    const lastActivity = demoPoints[userId].streak?.lastActivityDate;
    let streakBonus = 0;

    if (!lastActivity) {
      demoPoints[userId].streak = { currentStreak: 1, longestStreak: 1, lastActivityDate: today };
    } else if (lastActivity === today) {
      // Already active today
    } else {
      const lastActivityDate = new Date(lastActivity);
      const todayDate = new Date(today);
      const daysDiff = Math.floor((todayDate - lastActivityDate) / (1000 * 60 * 60 * 24));

      if (daysDiff === 1) {
        demoPoints[userId].streak.currentStreak += 1;
        streakBonus = Math.min(demoPoints[userId].streak.currentStreak * 5, 50);
      } else if (daysDiff > 1) {
        demoPoints[userId].streak.currentStreak = 1;
      }

      demoPoints[userId].streak.lastActivityDate = today;
    }

    if (demoPoints[userId].streak.currentStreak > demoPoints[userId].streak.longestStreak) {
      demoPoints[userId].streak.longestStreak = demoPoints[userId].streak.currentStreak;
    }

    const pointsAwarded = Math.floor((score / maxScore) * 100) + streakBonus;
    demoPoints[userId].totalPoints += pointsAwarded;

    res.json({
      success: true,
      pointsAwarded: pointsAwarded,
      streakBonus: streakBonus,
      currentStreak: demoPoints[userId].streak.currentStreak,
      message: streakBonus > 0
        ? `Earned ${pointsAwarded} points for completing ${activityType}! (+${streakBonus} streak bonus)`
        : `Earned ${pointsAwarded} points for completing ${activityType}!`
    });
  });

  // Generic fallback for other routes
  app.all('/api/*', (req, res) => {
    res.json({ success: false, message: 'MongoDB connection required for this endpoint' });
  });
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  if (!dbConnected) {
    console.log('\n📝 SETUP GUIDE:');
    console.log('1. Install MongoDB: https://www.mongodb.com/try/download/community');
    console.log('2. Start MongoDB service');
    console.log('3. Or set MONGODB_URI in .env file');
    console.log('\nCurrent status: Running in DEMO mode (mock authentication only)\n');
  }
});

module.exports = app;