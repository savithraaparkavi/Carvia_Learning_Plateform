const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Please add a resume title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  template: {
    type: String,
    enum: ['modern', 'classic', 'minimal', 'creative'],
    default: 'modern'
  },
  personalInfo: {
    fullName: String,
    email: String,
    phone: String,
    location: String,
    linkedin: String,
    github: String,
    portfolio: String,
    summary: {
      type: String,
      maxlength: [500, 'Summary cannot be more than 500 characters']
    }
  },
  education: [{
    degree: {
      type: String,
      required: true
    },
    institution: {
      type: String,
      required: true
    },
    location: String,
    startDate: Date,
    endDate: Date,
    current: {
      type: Boolean,
      default: false
    },
    grade: String,
    description: String
  }],
  experience: [{
    jobTitle: {
      type: String,
      required: true
    },
    company: {
      type: String,
      required: true
    },
    location: String,
    startDate: Date,
    endDate: Date,
    current: {
      type: Boolean,
      default: false
    },
    description: {
      type: String,
      maxlength: [1000, 'Description cannot be more than 1000 characters']
    },
    achievements: [String]
  }],
  skills: {
    technical: [String],
    soft: [String],
    tools: [String],
    languages: [{
      language: String,
      proficiency: {
        type: String,
        enum: ['beginner', 'intermediate', 'advanced', 'native']
      }
    }]
  },
  projects: [{
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      maxlength: [500, 'Description cannot be more than 500 characters']
    },
    technologies: [String],
    url: String,
    github: String,
    startDate: Date,
    endDate: Date,
    current: {
      type: Boolean,
      default: false
    }
  }],
  certifications: [{
    title: {
      type: String,
      required: true
    },
    issuer: {
      type: String,
      required: true
    },
    issueDate: Date,
    expiryDate: Date,
    credentialId: String,
    url: String
  }],
  awards: [{
    title: String,
    issuer: String,
    date: Date,
    description: String
  }],
  customSections: [{
    title: String,
    content: String,
    order: Number
  }],
  settings: {
    fontSize: {
      type: String,
      enum: ['small', 'medium', 'large'],
      default: 'medium'
    },
    fontFamily: {
      type: String,
      enum: ['arial', 'times', 'calibri', 'helvetica'],
      default: 'calibri'
    },
    colorScheme: {
      type: String,
      enum: ['blue', 'green', 'red', 'purple', 'gray'],
      default: 'blue'
    },
    layout: {
      type: String,
      enum: ['single', 'double'],
      default: 'single'
    }
  },
  atsScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  suggestions: [{
    section: String,
    suggestion: String,
    priority: {
      type: String,
      enum: ['high', 'medium', 'low']
    }
  }],
  isPublic: {
    type: Boolean,
    default: false
  },
  downloadCount: {
    type: Number,
    default: 0
  },
  lastModified: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for faster queries
resumeSchema.index({ user: 1, createdAt: -1 });
resumeSchema.index({ isPublic: 1 });

// Pre-save middleware to update lastModified
resumeSchema.pre('save', function(next) {
  this.lastModified = new Date();
  next();
});

// Method to calculate ATS score
resumeSchema.methods.calculateATSScore = function() {
  let score = 0;

  // Basic sections (20 points each)
  if (this.personalInfo && this.personalInfo.email) score += 20;
  if (this.education && this.education.length > 0) score += 20;
  if (this.experience && this.experience.length > 0) score += 20;
  if (this.skills && (this.skills.technical.length > 0 || this.skills.soft.length > 0)) score += 20;

  // Keywords and optimization (20 points)
  if (this.personalInfo && this.personalInfo.summary) score += 10;
  if (this.projects && this.projects.length > 0) score += 10;

  this.atsScore = Math.min(score, 100);
  return this.save();
};

module.exports = mongoose.model('Resume', resumeSchema);