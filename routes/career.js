const express = require('express');
const { body, validationResult } = require('express-validator');
const CareerAssessment = require('../models/CareerAssessment');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @desc    Submit career assessment
// @route   POST /api/career/assess
// @access  Private
router.post('/assess', protect, [
  body('stream', 'Stream is required').isIn(['cs', 'bio', 'commerce', 'arts', 'engineering', 'other']),
  body('interests', 'At least one interest is required').isArray({ min: 1 }),
  body('goal', 'Goal is required').isIn(['highsalary', 'passion', 'stability', 'abroad', 'entrepreneurship'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { stream, interests, goal, skills, experience } = req.body;

    // Generate career recommendations based on inputs
    const recommendations = generateCareerRecommendations(stream, interests, goal, skills);

    // Calculate assessment score
    const score = calculateAssessmentScore(stream, interests, goal, skills);

    // Generate insights
    const insights = generateInsights(stream, interests, goal);

    // Generate next steps
    const nextSteps = generateNextSteps(recommendations, skills);

    // Create assessment record
    const assessment = await CareerAssessment.create({
      user: req.user.id,
      stream,
      interests,
      goal,
      skills,
      experience,
      recommendations,
      score,
      insights,
      nextSteps
    });

    // Update user stats
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { 'stats.assessmentsTaken': 1 },
      $push: {
        assessments: {
          type: 'career',
          results: { score, recommendations: recommendations.map(r => r.career) }
        }
      }
    });

    res.status(201).json({
      success: true,
      message: 'Career assessment completed successfully',
      data: {
        assessment,
        score,
        recommendations,
        insights,
        nextSteps
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get user's career assessments
// @route   GET /api/career/assessments
// @access  Private
router.get('/assessments', protect, async (req, res) => {
  try {
    const assessments = await CareerAssessment.find({ user: req.user.id })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: assessments.length,
      data: assessments
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get career assessment by ID
// @route   GET /api/career/assessments/:id
// @access  Private
router.get('/assessments/:id', protect, async (req, res) => {
  try {
    const assessment = await CareerAssessment.findById(req.params.id);

    if (!assessment) {
      return res.status(404).json({
        success: false,
        message: 'Assessment not found'
      });
    }

    // Check ownership
    if (assessment.user.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this assessment'
      });
    }

    res.json({
      success: true,
      data: assessment
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get career recommendations
// @route   GET /api/career/recommendations
// @access  Private
router.get('/recommendations', protect, async (req, res) => {
  try {
    const latestAssessment = await CareerAssessment.findOne({ user: req.user.id })
      .sort({ createdAt: -1 });

    if (!latestAssessment) {
      return res.json({
        success: true,
        message: 'No career assessments found. Please take the career assessment first.',
        data: []
      });
    }

    res.json({
      success: true,
      data: latestAssessment.recommendations
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Helper functions
function generateCareerRecommendations(stream, interests, goal, skills) {
  const recommendations = [];

  // Base recommendations based on interests
  if (interests.includes('coding')) {
    recommendations.push({
      career: 'Software Developer',
      description: 'Design, develop, and maintain software applications',
      salary: { min: 400000, max: 1500000 },
      skills: ['Programming', 'Problem Solving', 'Algorithms'],
      courses: [
        { title: 'Full Stack Development', platform: 'Udemy', url: '#', duration: '40 hours' },
        { title: 'Data Structures & Algorithms', platform: 'Coursera', url: '#', duration: '30 hours' }
      ],
      companies: ['Google', 'Microsoft', 'Amazon', 'TCS', 'Infosys'],
      growth: 'high'
    });
  }

  if (interests.includes('data')) {
    recommendations.push({
      career: 'Data Analyst',
      description: 'Analyze data to help organizations make informed decisions',
      salary: { min: 350000, max: 1200000 },
      skills: ['SQL', 'Excel', 'Python', 'Statistics'],
      courses: [
        { title: 'Data Analysis with Python', platform: 'Coursera', url: '#', duration: '25 hours' },
        { title: 'SQL for Data Science', platform: 'Udemy', url: '#', duration: '15 hours' }
      ],
      companies: ['Amazon', 'Flipkart', 'Paytm', 'Accenture'],
      growth: 'high'
    });
  }

  if (interests.includes('design')) {
    recommendations.push({
      career: 'UI/UX Designer',
      description: 'Create intuitive and visually appealing user interfaces',
      salary: { min: 300000, max: 1000000 },
      skills: ['Figma', 'Adobe XD', 'User Research', 'Prototyping'],
      courses: [
        { title: 'UI/UX Design Specialization', platform: 'Coursera', url: '#', duration: '35 hours' },
        { title: 'Figma UI/UX Design', platform: 'Udemy', url: '#', duration: '20 hours' }
      ],
      companies: ['Google', 'Microsoft', 'Adobe', 'Byju\'s'],
      growth: 'medium'
    });
  }

  if (interests.includes('security')) {
    recommendations.push({
      career: 'Cyber Security Analyst',
      description: 'Protect systems and networks from cyber threats',
      salary: { min: 450000, max: 1800000 },
      skills: ['Network Security', 'Ethical Hacking', 'Risk Assessment'],
      courses: [
        { title: 'Cyber Security Specialization', platform: 'Coursera', url: '#', duration: '45 hours' },
        { title: 'Certified Ethical Hacker', platform: 'Udemy', url: '#', duration: '50 hours' }
      ],
      companies: ['Palo Alto', 'Cisco', 'IBM', 'TCS'],
      growth: 'high'
    });
  }

  if (interests.includes('management')) {
    recommendations.push({
      career: 'Project Manager',
      description: 'Lead and coordinate software development projects',
      salary: { min: 600000, max: 2500000 },
      skills: ['Agile', 'Scrum', 'Leadership', 'Communication'],
      courses: [
        { title: 'Project Management Professional', platform: 'Coursera', url: '#', duration: '60 hours' },
        { title: 'Agile Project Management', platform: 'Udemy', url: '#', duration: '25 hours' }
      ],
      companies: ['Microsoft', 'Google', 'Amazon', 'TCS'],
      growth: 'medium'
    });
  }

  // Filter based on goal
  if (goal === 'highsalary') {
    return recommendations.filter(rec => rec.salary.min >= 500000);
  }

  if (goal === 'abroad') {
    return recommendations.filter(rec =>
      rec.companies.some(company =>
        ['Google', 'Microsoft', 'Amazon', 'Adobe'].includes(company)
      )
    );
  }

  return recommendations.slice(0, 3); // Return top 3 recommendations
}

function calculateAssessmentScore(stream, interests, goal, skills) {
  let score = 50; // Base score

  // Stream bonus
  if (stream === 'cs') score += 20;

  // Interests bonus
  score += interests.length * 5;

  // Skills bonus
  if (skills && skills.length > 0) {
    score += skills.length * 3;
  }

  // Goal alignment bonus
  if (goal) score += 10;

  return Math.min(score, 100);
}

function generateInsights(stream, interests, goal) {
  const insights = {
    strengths: [],
    weaknesses: [],
    opportunities: [],
    threats: []
  };

  // Strengths
  if (stream === 'cs') insights.strengths.push('Strong technical foundation');
  if (interests.includes('coding')) insights.strengths.push('Programming aptitude');
  if (interests.length >= 3) insights.strengths.push('Diverse skill set');

  // Weaknesses
  if (interests.length < 2) insights.weaknesses.push('Limited career interests');
  if (!skills || skills.length === 0) insights.weaknesses.push('Need skill development');

  // Opportunities
  if (goal === 'highsalary') insights.opportunities.push('High-demand technical roles');
  if (goal === 'abroad') insights.opportunities.push('Global job market access');

  // Threats
  insights.threats.push('Rapidly evolving technology landscape');
  if (stream !== 'cs') insights.threats.push('May need additional training');

  return insights;
}

function generateNextSteps(recommendations, skills) {
  const nextSteps = [];

  // Learning recommendations
  recommendations.forEach(rec => {
    nextSteps.push({
      step: `Learn ${rec.skills.join(', ')}`,
      priority: 'high',
      timeline: '3-6 months',
      resources: rec.courses.map(c => `${c.title} on ${c.platform}`)
    });
  });

  // Project work
  nextSteps.push({
    step: 'Build portfolio projects',
    priority: 'high',
    timeline: 'Ongoing',
    resources: ['GitHub', 'Personal projects', 'Open source contributions']
  });

  // Networking
  nextSteps.push({
    step: 'Network with professionals',
    priority: 'medium',
    timeline: 'Ongoing',
    resources: ['LinkedIn', 'Professional meetups', 'Industry conferences']
  });

  return nextSteps;
}

module.exports = router;