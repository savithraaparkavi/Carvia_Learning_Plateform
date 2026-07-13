const mongoose = require('mongoose');

const careerAssessmentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  stream: {
    type: String,
    enum: ['cs', 'bio', 'commerce', 'arts', 'engineering', 'other'],
    required: true
  },
  interests: [{
    type: String,
    enum: ['coding', 'design', 'logic', 'data', 'security', 'management', 'writing', 'research', 'teaching']
  }],
  goal: {
    type: String,
    enum: ['highsalary', 'passion', 'stability', 'abroad', 'entrepreneurship'],
    required: true
  },
  skills: [{
    name: String,
    level: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced']
    }
  }],
  experience: {
    type: String,
    enum: ['fresher', '1-2years', '3-5years', '5+years']
  },
  recommendations: [{
    career: {
      type: String,
      required: true
    },
    description: String,
    salary: {
      min: Number,
      max: Number,
      currency: {
        type: String,
        default: 'INR'
      }
    },
    skills: [String],
    courses: [{
      title: String,
      platform: String,
      url: String,
      duration: String
    }],
    companies: [String],
    growth: {
      type: String,
      enum: ['high', 'medium', 'low']
    }
  }],
  score: {
    type: Number,
    min: 0,
    max: 100
  },
  insights: {
    strengths: [String],
    weaknesses: [String],
    opportunities: [String],
    threats: [String]
  },
  nextSteps: [{
    step: String,
    priority: {
      type: String,
      enum: ['high', 'medium', 'low']
    },
    timeline: String,
    resources: [String]
  }]
}, {
  timestamps: true
});

// Index for faster queries
careerAssessmentSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('CareerAssessment', careerAssessmentSchema);