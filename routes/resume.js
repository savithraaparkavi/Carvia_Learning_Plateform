const express = require('express');
const { body, validationResult } = require('express-validator');
const Resume = require('../models/Resume');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @desc    Create new resume
// @route   POST /api/resume
// @access  Private
router.post('/', protect, [
  body('title', 'Resume title is required').not().isEmpty(),
  body('personalInfo.fullName', 'Full name is required').not().isEmpty(),
  body('personalInfo.email', 'Email is required').isEmail()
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

    const resume = await Resume.create({
      ...req.body,
      user: req.user.id
    });

    // Calculate ATS score
    await resume.calculateATSScore();

    res.status(201).json({
      success: true,
      message: 'Resume created successfully',
      data: resume
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get all user resumes
// @route   GET /api/resume
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const resumes = await Resume.find({ user: req.user.id })
      .sort({ updatedAt: -1 });

    res.json({
      success: true,
      count: resumes.length,
      data: resumes
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get single resume
// @route   GET /api/resume/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    // Check ownership
    if (resume.user.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this resume'
      });
    }

    res.json({
      success: true,
      data: resume
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Update resume
// @route   PUT /api/resume/:id
// @access  Private
router.put('/:id', async (req, res) => {
  try {
    let resume = await Resume.findById(req.params.id);

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    // Check ownership
    if (resume.user.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to update this resume'
      });
    }

    resume = await Resume.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    // Recalculate ATS score
    await resume.calculateATSScore();

    res.json({
      success: true,
      message: 'Resume updated successfully',
      data: resume
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Delete resume
// @route   DELETE /api/resume/:id
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    // Check ownership
    if (resume.user.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to delete this resume'
      });
    }

    await Resume.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Resume deleted successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get resume suggestions
// @route   GET /api/resume/:id/suggestions
// @access  Private
router.get('/:id/suggestions', protect, async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    // Check ownership
    if (resume.user.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this resume'
      });
    }

    const suggestions = generateResumeSuggestions(resume);

    res.json({
      success: true,
      data: suggestions
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Duplicate resume
// @route   POST /api/resume/:id/duplicate
// @access  Private
router.post('/:id/duplicate', async (req, res) => {
  try {
    const originalResume = await Resume.findById(req.params.id);

    if (!originalResume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    // Check ownership
    if (originalResume.user.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to duplicate this resume'
      });
    }

    const duplicatedResume = new Resume({
      ...originalResume.toObject(),
      _id: undefined,
      title: `${originalResume.title} (Copy)`,
      isPublic: false,
      downloadCount: 0
    });

    await duplicatedResume.save();

    res.status(201).json({
      success: true,
      message: 'Resume duplicated successfully',
      data: duplicatedResume
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Helper function to generate resume suggestions
function generateResumeSuggestions(resume) {
  const suggestions = [];

  // Personal info suggestions
  if (!resume.personalInfo.summary || resume.personalInfo.summary.length < 50) {
    suggestions.push({
      section: 'Summary',
      suggestion: 'Add a compelling professional summary (2-3 sentences) highlighting your key strengths and career goals',
      priority: 'high'
    });
  }

  // Education suggestions
  if (!resume.education || resume.education.length === 0) {
    suggestions.push({
      section: 'Education',
      suggestion: 'Add your educational background including degree, institution, and graduation year',
      priority: 'high'
    });
  }

  // Experience suggestions
  if (!resume.experience || resume.experience.length === 0) {
    suggestions.push({
      section: 'Experience',
      suggestion: 'Add your work experience with job titles, company names, and key responsibilities',
      priority: 'high'
    });
  } else {
    resume.experience.forEach((exp, index) => {
      if (!exp.description || exp.description.length < 50) {
        suggestions.push({
          section: `Experience ${index + 1}`,
          suggestion: 'Add detailed job descriptions with quantifiable achievements and responsibilities',
          priority: 'medium'
        });
      }
    });
  }

  // Skills suggestions
  if (!resume.skills || (!resume.skills.technical.length && !resume.skills.soft.length)) {
    suggestions.push({
      section: 'Skills',
      suggestion: 'Add both technical and soft skills relevant to your target job',
      priority: 'high'
    });
  }

  // Projects suggestions
  if (!resume.projects || resume.projects.length === 0) {
    suggestions.push({
      section: 'Projects',
      suggestion: 'Add personal or professional projects to showcase your practical skills',
      priority: 'medium'
    });
  }

  // ATS optimization suggestions
  if (resume.atsScore < 70) {
    suggestions.push({
      section: 'ATS Optimization',
      suggestion: 'Use standard section headings and include relevant keywords from job descriptions',
      priority: 'high'
    });
  }

  return suggestions;
}

module.exports = router;