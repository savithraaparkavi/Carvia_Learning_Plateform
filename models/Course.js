const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a course title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
    maxlength: [1000, 'Description cannot be more than 1000 characters']
  },
  instructor: {
    type: String,
    required: [true, 'Please add an instructor name']
  },
  category: {
    type: String,
    required: true,
    enum: [
      'programming', 'web-development', 'data-science', 'machine-learning',
      'cyber-security', 'cloud-computing', 'mobile-development', 'design',
      'business', 'marketing', 'soft-skills', 'career-development'
    ]
  },
  level: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  duration: {
    type: Number, // in hours
    required: true
  },
  price: {
    type: Number,
    default: 0
  },
  currency: {
    type: String,
    default: 'INR'
  },
  platform: {
    type: String,
    enum: ['coursera', 'udemy', 'edureka', 'upgrad', 'linkedin', 'youtube', 'internal'],
    required: true
  },
  url: {
    type: String,
    required: true
  },
  thumbnail: {
    type: String
  },
  tags: [String],
  prerequisites: [String],
  learningOutcomes: [String],
  syllabus: [{
    title: String,
    description: String,
    duration: Number // in minutes
  }],
  rating: {
    average: {
      type: Number,
      min: 0,
      max: 5,
      default: 0
    },
    count: {
      type: Number,
      default: 0
    }
  },
  enrollmentCount: {
    type: Number,
    default: 0
  },
  completionRate: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'archived'],
    default: 'active'
  },
  featured: {
    type: Boolean,
    default: false
  },
  createdBy: {
    type: mongoose.Schema.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index for better query performance
courseSchema.index({ category: 1, level: 1, rating: -1 });
courseSchema.index({ title: 'text', description: 'text', tags: 'text' });

// Virtual for duration in readable format
courseSchema.virtual('durationFormatted').get(function() {
  const hours = Math.floor(this.duration);
  const minutes = Math.round((this.duration - hours) * 60);
  return `${hours}h ${minutes}m`;
});

// Static method to get courses by category
courseSchema.statics.getByCategory = function(category) {
  return this.find({ category, status: 'active' }).sort({ rating: -1 });
};

// Static method to get featured courses
courseSchema.statics.getFeatured = function() {
  return this.find({ featured: true, status: 'active' }).limit(10);
};

module.exports = mongoose.model('Course', courseSchema);