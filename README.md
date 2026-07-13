# Carvia - AI Career Guidance Platform

A comprehensive backend API for the Carvia Career Guidance Platform built with Node.js, Express, MongoDB, and OpenAI integration.

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm (comes with Node.js)
- MongoDB (local or cloud instance)
- OpenAI API Key

### Installation & Setup

1. **Install Node.js** (if not already installed):
   ```bash
   # Download from: https://nodejs.org/
   # Or use nvm: https://github.com/nvm-sh/nvm
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment**:
   - Open `.env` file and add your keys:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/carvia
   JWT_SECRET=your_super_secret_jwt_key_here
   JWT_EXPIRE=7d
   OPENAI_API_KEY=your_actual_openai_api_key_here
   FRONTEND_URL=http://localhost:3000
   ```

4. **Start MongoDB**:
   - Make sure MongoDB is running on your system

5. **Run the Server**:
   ```bash
   npm start
   ```

6. **Open Frontend**:
   - Open any `.html` file directly in your browser
   - AI chat widget will be available on all pages

## 🤖 AI Features

The platform includes AI-powered features accessible through the chat widget on all pages:

- **💬 General Chat**: AI-powered career guidance conversations
- **📄 Resume Analysis**: Get feedback on your resume content
- **🎯 Interview Prep**: Generate tailored interview questions
- **📊 Skill Gap Analysis**: Identify missing skills for your target role
- **📚 Course Recommendations**: Get personalized learning suggestions

### AI Chat Widget

The AI chat widget appears as a floating button on all pages and provides:
- Real-time AI conversations
- Quick action buttons for common tasks
- Fallback responses when backend is unavailable
- Chat history persistence in localStorage

## Features

- **User Authentication & Authorization** - JWT-based authentication with role-based access
- **AI-Powered Career Assessment** - Intelligent career guidance based on user interests and goals
- **Resume Builder & Analysis** - Create, edit, and optimize resumes with AI scoring
- **Course Management** - Browse and track learning progress
- **Interview Preparation** - AI-generated mock interviews and feedback
- **Progress Tracking** - Monitor user learning and career development
- **Universal AI Chat** - AI assistant available on all platform pages

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM
- **AI**: OpenAI GPT integration
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: Helmet, CORS, Rate Limiting
- **Validation**: Express Validator
- **Frontend**: Vanilla HTML/CSS/JS with modern design

## Project Structure

```
├── server.js              # Main Express server
├── ai-chat-widget.js      # Universal AI chat widget
├── *.html                 # Frontend pages with AI integration
├── models/                # MongoDB models
│   ├── User.js
│   ├── CareerAssessment.js
│   ├── Course.js
│   └── Resume.js
├── routes/                # API routes
│   ├── auth.js           # Authentication
│   ├── career.js         # Career assessments
│   ├── resume.js         # Resume management
│   └── ai.js             # AI features
├── package.json           # Dependencies
├── .env                   # Environment variables
└── README.md             # This file
```

## API Endpoints

### AI Endpoints
```http
POST /api/ai/chat
POST /api/ai/resume-analysis
POST /api/ai/interview-questions
POST /api/ai/skill-gap
POST /api/ai/course-recommendations
```

### Authentication Endpoints
```http
POST /api/auth/register
POST /api/auth/login
```

### Career Assessment
```http
POST /api/career/assess
Authorization: Bearer <token>
Content-Type: application/json

{
  "stream": "cs",
  "interests": ["coding", "logic"],
  "goal": "highsalary",
  "skills": [{"name": "JavaScript", "level": "intermediate"}]
}
```

### Resume Management

#### Create Resume
```http
POST /api/resume
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Software Developer Resume",
  "personalInfo": {
    "fullName": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890"
  },
  "education": [...],
  "experience": [...],
  "skills": {...}
}
```

## Database Models

### User Model
- Personal information, authentication, preferences
- Career goals, education, experience, skills
- Progress tracking and statistics

### Career Assessment Model
- User assessments with recommendations
- Career suggestions based on interests and goals
- Next steps and learning paths

### Resume Model
- Resume templates and content
- ATS scoring and optimization suggestions
- Public/private visibility settings

### Course Model
- Course catalog with ratings and reviews
- Progress tracking for enrolled users
- Prerequisites and learning outcomes

## Security Features

- **JWT Authentication** - Secure token-based authentication
- **Password Hashing** - bcrypt for secure password storage
- **Rate Limiting** - Protection against brute force attacks
- **CORS** - Cross-origin resource sharing configuration
- **Helmet** - Security headers for production
- **Input Validation** - Comprehensive validation with express-validator

## Development

### Project Structure
```
carvia-backend/
├── models/          # Database models
├── routes/          # API routes
├── middleware/      # Custom middleware
├── controllers/     # Route controllers (future)
├── utils/          # Utility functions
├── public/         # Static files
├── server.js       # Main server file
├── package.json    # Dependencies
└── .env           # Environment variables
```

### Available Scripts
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm test` - Run tests

## Deployment

### Environment Variables for Production
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/carvia
JWT_SECRET=your_production_jwt_secret
JWT_EXPIRE=7d
FRONTEND_URL=https://your-frontend-domain.com
```

### PM2 Deployment (Recommended)
```bash
npm install -g pm2
pm2 start server.js --name "carvia-backend"
pm2 startup
pm2 save
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.

## Support

For support, email support@carvia.com or create an issue in the repository.