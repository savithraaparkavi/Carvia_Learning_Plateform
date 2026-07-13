const express = require('express');
const { body, validationResult } = require('express-validator');
const OpenAI = require('openai');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Initialize OpenAI (you'll need to add OPENAI_API_KEY to .env)
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// @desc    AI Career Chatbot
// @route   POST /api/ai/chat
// @access  Private
router.post('/chat', protect, [
  body('message', 'Message is required').not().isEmpty(),
  body('context', 'Context is required').isIn(['career', 'resume', 'interview', 'skills'])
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

    const { message, context, userProfile } = req.body;

    let systemPrompt = '';

    switch (context) {
      case 'career':
        systemPrompt = `You are Carvia, an expert career guidance AI. Help users with career advice, job search, skill development, and career transitions. Be encouraging, professional, and provide actionable advice.`;
        break;
      case 'resume':
        systemPrompt = `You are a professional resume consultant. Help users improve their resumes, suggest better wording, optimize for ATS systems, and provide feedback on content and formatting.`;
        break;
      case 'interview':
        systemPrompt = `You are an interview coach. Help users prepare for job interviews by providing practice questions, feedback on answers, and tips for different types of interviews.`;
        break;
      case 'skills':
        systemPrompt = `You are a skills development expert. Help users identify skill gaps, suggest learning paths, recommend courses, and provide guidance on skill acquisition.`;
        break;
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message }
      ],
      max_tokens: 500,
      temperature: 0.7
    });

    const aiResponse = completion.choices[0].message.content;

    res.json({
      success: true,
      response: aiResponse,
      context: context
    });
  } catch (error) {
    console.error('AI Chat Error:', error);
    res.status(500).json({
      success: false,
      message: 'AI service temporarily unavailable',
      fallback: getFallbackResponse(req.body.context)
    });
  }
});

// @desc    AI Resume Analysis
// @route   POST /api/ai/analyze-resume
// @access  Private
router.post('/analyze-resume', protect, [
  body('resumeText', 'Resume text is required').not().isEmpty()
], async (req, res) => {
  try {
    const { resumeText, jobTitle } = req.body;

    const prompt = `Analyze this resume for a ${jobTitle || 'software developer'} position. Provide:
1. Overall score (0-100)
2. Strengths (3-5 points)
3. Areas for improvement (3-5 points)
4. ATS optimization suggestions
5. Keyword recommendations

Resume:
${resumeText}

Format your response as JSON with keys: score, strengths, improvements, atsSuggestions, keywords`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 800,
      temperature: 0.3
    });

    const analysis = JSON.parse(completion.choices[0].message.content);

    res.json({
      success: true,
      analysis: analysis
    });
  } catch (error) {
    console.error('Resume Analysis Error:', error);
    res.status(500).json({
      success: false,
      message: 'Resume analysis failed',
      fallback: {
        score: 75,
        strengths: ['Good structure', 'Relevant experience'],
        improvements: ['Add more metrics', 'Include keywords'],
        atsSuggestions: ['Use standard headings', 'Include job title keywords'],
        keywords: ['JavaScript', 'React', 'Node.js']
      }
    });
  }
});

// @desc    AI Interview Questions Generator
// @route   POST /api/ai/interview-questions
// @access  Private
router.post('/interview-questions', protect, [
  body('jobTitle', 'Job title is required').not().isEmpty(),
  body('experience', 'Experience level is required').isIn(['fresher', 'junior', 'mid', 'senior'])
], async (req, res) => {
  try {
    const { jobTitle, experience, company } = req.body;

    const prompt = `Generate 10 interview questions for a ${experience} level ${jobTitle} position${company ? ` at ${company}` : ''}.

Include:
- 3 technical questions
- 3 behavioral questions
- 2 situational questions
- 2 company-specific questions

Format as JSON with categories: technical, behavioral, situational, companySpecific`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 600,
      temperature: 0.5
    });

    const questions = JSON.parse(completion.choices[0].message.content);

    res.json({
      success: true,
      questions: questions,
      jobTitle: jobTitle,
      experience: experience
    });
  } catch (error) {
    console.error('Interview Questions Error:', error);
    res.status(500).json({
      success: false,
      message: 'Question generation failed',
      fallback: {
        technical: [
          'Explain your understanding of core concepts',
          'Describe a challenging technical problem you solved',
          'What technologies are you most proficient in?'
        ],
        behavioral: [
          'Tell me about a time you faced a difficult challenge',
          'Describe your approach to learning new technologies',
          'How do you handle tight deadlines?'
        ],
        situational: [
          'How would you handle a disagreement with a colleague?',
          'What would you do if you discovered a bug in production?'
        ],
        companySpecific: [
          'Why do you want to work for our company?',
          'What do you know about our products/services?'
        ]
      }
    });
  }
});

// @desc    AI Skill Gap Analysis
// @route   POST /api/ai/skill-gap
// @access  Private
router.post('/skill-gap', protect, [
  body('currentSkills', 'Current skills are required').isArray(),
  body('targetRole', 'Target role is required').not().isEmpty()
], async (req, res) => {
  try {
    const { currentSkills, targetRole, experience } = req.body;

    const prompt = `Analyze skill gaps for a ${experience || 'mid-level'} ${targetRole}.

Current skills: ${currentSkills.join(', ')}

Provide:
1. Required skills for the role (top 10)
2. Missing skills from current skill set
3. Skill priority ranking (high/medium/low)
4. Learning recommendations with time estimates
5. Career progression advice

Format as JSON with keys: requiredSkills, missingSkills, priorities, recommendations, advice`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 800,
      temperature: 0.4
    });

    const analysis = JSON.parse(completion.choices[0].message.content);

    res.json({
      success: true,
      analysis: analysis,
      targetRole: targetRole
    });
  } catch (error) {
    console.error('Skill Gap Analysis Error:', error);
    res.status(500).json({
      success: false,
      message: 'Skill gap analysis failed',
      fallback: {
        requiredSkills: ['JavaScript', 'React', 'Node.js', 'SQL', 'Git'],
        missingSkills: ['React', 'Node.js', 'SQL'],
        priorities: { 'React': 'high', 'Node.js': 'high', 'SQL': 'medium' },
        recommendations: [
          { skill: 'React', time: '2-3 months', resources: ['Udemy', 'Official Docs'] },
          { skill: 'Node.js', time: '1-2 months', resources: ['Node.js Docs', 'Express'] }
        ],
        advice: 'Focus on full-stack development skills for better career prospects'
      }
    });
  }
});

// @desc    AI Course Recommendations
// @route   POST /api/ai/course-recommendations
// @access  Private
router.post('/course-recommendations', protect, [
  body('skills', 'Skills are required').isArray(),
  body('goal', 'Goal is required').not().isEmpty()
], async (req, res) => {
  try {
    const { skills, goal, experience } = req.body;

    const prompt = `Recommend online courses for someone wanting to ${goal}.

Current skills: ${skills.join(', ')}
Experience level: ${experience || 'intermediate'}

Suggest 5-7 courses with:
- Course title
- Platform (Coursera, Udemy, edX, etc.)
- Duration
- Difficulty level
- Why it's recommended

Format as JSON array of course objects`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 700,
      temperature: 0.6
    });

    const courses = JSON.parse(completion.choices[0].message.content);

    res.json({
      success: true,
      courses: courses,
      goal: goal
    });
  } catch (error) {
    console.error('Course Recommendations Error:', error);
    res.status(500).json({
      success: false,
      message: 'Course recommendations failed',
      fallback: [
        {
          title: 'Complete Web Development Bootcamp',
          platform: 'Udemy',
          duration: '60 hours',
          difficulty: 'Beginner',
          reason: 'Comprehensive foundation for web development'
        },
        {
          title: 'JavaScript Algorithms and Data Structures',
          platform: 'freeCodeCamp',
          duration: '300 hours',
          difficulty: 'Intermediate',
          reason: 'Essential for technical interviews'
        }
      ]
    });
  }
});

// Fallback responses when AI is unavailable
function getFallbackResponse(context) {
  const fallbacks = {
    career: "I'm here to help with your career guidance! Consider updating your skills and networking more.",
    resume: "Focus on quantifiable achievements and relevant keywords in your resume.",
    interview: "Practice common interview questions and prepare STAR method answers.",
    skills: "Identify your target role and work on the most in-demand skills in that field."
  };
  return fallbacks[context] || "I'm here to help! Please try again later.";
}

module.exports = router;