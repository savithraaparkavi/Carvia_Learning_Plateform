const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a name'],
    trim: true,
    maxlength: [50, 'Name cannot be more than 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Please add an email'],
    unique: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email'
    ]
  },
  password: {
    type: String,
    required: [true, 'Please add a password'],
    minlength: 6,
    select: false // Don't return password in queries
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  userType: {
    type: String,
    enum: ['school', 'fresher', 'college', 'worker'],
    required: true
  },
  profile: {
    avatar: String,
    bio: {
      type: String,
      maxlength: [500, 'Bio cannot be more than 500 characters']
    },
    location: String,
    phone: String,
    dateOfBirth: Date,
    gender: {
      type: String,
      enum: ['male', 'female', 'other']
    }
  },
  education: [{
    degree: String,
    institution: String,
    year: Number,
    grade: String,
    stream: {
      type: String,
      enum: ['cs', 'bio', 'commerce', 'arts', 'engineering', 'other']
    }
  }],
  experience: [{
    jobTitle: String,
    company: String,
    duration: String,
    description: String,
    current: {
      type: Boolean,
      default: false
    }
  }],
  skills: [{
    name: String,
    level: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'expert']
    },
    category: {
      type: String,
      enum: ['technical', 'soft', 'domain']
    }
  }],
  careerGoals: {
    targetRole: String,
    industry: String,
    salary: Number,
    location: String,
    timeline: String
  },
  assessments: [{
    type: {
      type: String,
      enum: ['career', 'skills', 'personality']
    },
    date: {
      type: Date,
      default: Date.now
    },
    results: mongoose.Schema.Types.Mixed,
    recommendations: [String]
  }],
  courses: [{
    courseId: {
      type: mongoose.Schema.ObjectId,
      ref: 'Course'
    },
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    completed: {
      type: Boolean,
      default: false
    },
    enrolledAt: {
      type: Date,
      default: Date.now
    },
    completedAt: Date
  }],
  resumes: [{
    title: String,
    content: String,
    template: String,
    createdAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: Date
  }],
  interviews: [{
    company: String,
    role: String,
    date: Date,
    status: {
      type: String,
      enum: ['scheduled', 'completed', 'cancelled'],
      default: 'scheduled'
    },
    feedback: String,
    rating: {
      type: Number,
      min: 1,
      max: 5
    }
  }],
  notifications: [{
    title: String,
    message: String,
    type: {
      type: String,
      enum: ['info', 'warning', 'success', 'error']
    },
    read: {
      type: Boolean,
      default: false
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  preferences: {
    theme: {
      type: String,
      enum: ['light', 'dark'],
      default: 'dark'
    },
    notifications: {
      email: { type: Boolean, default: true },
      push: { type: Boolean, default: true },
      sms: { type: Boolean, default: false }
    },
    privacy: {
      profileVisible: { type: Boolean, default: true },
      showProgress: { type: Boolean, default: true }
    }
  },
  stats: {
    totalLogins: { type: Number, default: 0 },
    lastLogin: Date,
    coursesCompleted: { type: Number, default: 0 },
    assessmentsTaken: { type: Number, default: 0 },
    interviewsAttended: { type: Number, default: 0 },
    profileCompleteness: { type: Number, default: 0, min: 0, max: 100 }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Encrypt password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    next();
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Sign JWT and return
userSchema.methods.getSignedJwtToken = function() {
  return jwt.sign({ id: this._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE
  });
};

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Calculate profile completeness
userSchema.methods.calculateProfileCompleteness = function() {
  let completeness = 0;
  const fields = ['name', 'email', 'profile.bio', 'profile.location', 'education', 'skills'];

  fields.forEach(field => {
    if (this.get(field)) completeness += 15;
  });

  this.stats.profileCompleteness = Math.min(completeness, 100);
  return this.save();
};

module.exports = mongoose.model('User', userSchema);