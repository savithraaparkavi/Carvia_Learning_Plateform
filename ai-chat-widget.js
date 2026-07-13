/* AI Chat Widget for Carvia Platform */
/* This widget provides AI-powered career guidance across all pages */

class CarviaAIChat {
    constructor() {
        this.isOpen = false;
        this.messages = [];
        this.apiUrl = 'http://localhost:5000/api/ai'; // Backend API URL
        this.init();
    }

    init() {
        this.createChatWidget();
        this.attachEventListeners();
        this.loadChatHistory();
    }

    createChatWidget() {
        // Create main chat container
        const chatContainer = document.createElement('div');
        chatContainer.id = 'carvia-ai-chat';
        chatContainer.innerHTML = `
            <div class="chat-toggle">
                <div class="chat-icon">🤖</div>
                <div class="chat-label">AI Career Guide</div>
            </div>
            <div class="chat-window">
                <div class="chat-header">
                    <div class="chat-title">
                        <span class="ai-icon">🧠</span>
                        Carvia AI Assistant
                    </div>
                    <button class="chat-close">&times;</button>
                </div>
                <div class="chat-messages">
                    <div class="message ai-message">
                        <div class="message-avatar">🤖</div>
                        <div class="message-content">
                            Hello! I'm your AI career guide. I can help you with:
                            <ul>
                                <li>• Resume analysis and improvement</li>
                                <li>• Interview preparation</li>
                                <li>• Skill gap analysis</li>
                                <li>• Course recommendations</li>
                                <li>• Career guidance</li>
                            </ul>
                            What would you like help with today?
                        </div>
                    </div>
                </div>
                <div class="chat-input-area">
                    <div class="quick-actions">
                        <button class="quick-btn" data-action="resume"> Analyze Resume</button>
                        <button class="quick-btn" data-action="interview"> Interview Prep</button>
                        <button class="quick-btn" data-action="skills"> Skill Analysis</button>
                        <button class="quick-btn" data-action="courses">Course Recs</button>
                    </div>
                    <div class="input-container">
                        <input type="text" class="chat-input" placeholder="Ask me anything about your career..." />
                        <button class="send-btn"></button>
                    </div>
                </div>
            </div>
        `;

        // Add styles
        const styles = document.createElement('style');
        styles.textContent = `
            #carvia-ai-chat {
                position: fixed;
                bottom: 20px;
                right: 20px;
                z-index: 1000;
                font-family: 'Poppins', sans-serif;
            }

            .chat-toggle {
                background: linear-gradient(135deg, #fbd2f1 0%, #c6a7e6 100%);
                border-radius: 50px;
                padding: 12px 20px;
                cursor: pointer;
                display: flex;
                align-items: center;
                gap: 10px;
                box-shadow: 0 4px 20px rgba(102, 126, 234, 0.3);
                transition: all 0.3s ease;
                margin-left: auto;
                width: fit-content;
            }

            .chat-toggle:hover {
                transform: translateY(-2px);
                box-shadow: 0 6px 25px rgba(102, 126, 234, 0.4);
            }

            .chat-icon {
                font-size: 24px;
                animation: pulse 2s infinite;
            }

            .chat-label {
                font-weight: 600;
                font-size: 14px;
                color: black;
            }

            .chat-window {
                position: absolute;
                bottom: 70px;
                right: 0;
                width: 380px;
                height: 600px;
                background: rgba(228, 233, 245, 0.95);
                backdrop-filter: blur(20px);
                border-radius: 20px;
                border: 1px solid rgba(255, 255, 255, 0.1);
                display: none;
                flex-direction: column;
                box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
                overflow: hidden;
            }

            .chat-window.open {
                display: flex;
            }

            .chat-header {
                background: linear-gradient(135deg,  #fbd2f1 0%, #c6a7e6 100%);
                padding: 20px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                border-radius: 20px 20px 0 0;
            }

            .chat-title {
                display: flex;
                align-items: center;
                gap: 10px;
                font-weight: 600;
                color: black;
            }

            .ai-icon {
                font-size: 20px;
            }

            .chat-close {
                background: none;
                border: none;
                color: black;
                font-size: 24px;
                cursor: pointer;
                padding: 0;
                width: 30px;
                height: 30px;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 50%;
                transition: background 0.2s;
            }

            .chat-close:hover {
                background: rgba(255, 255, 255, 0.1);
            }

            .chat-messages {
                flex: 1;
                padding: 20px;
                overflow-y: auto;
                scroll-behavior: smooth;
            }

            .message {
                display: flex;
                gap: 12px;
                margin-bottom: 16px;
                animation: slideIn 0.3s ease-out;
            }

            .message-avatar {
                width: 36px;
                height: 36px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 16px;
                flex-shrink: 0;
            }

            .ai-message .message-avatar {
                background: linear-gradient(135deg,  #fbd2f1 0%, #c6a7e6 100%);
            }

            .user-message {
                flex-direction: row-reverse;
            }

            .user-message .message-avatar {
                background: linear-gradient(135deg, #f093fb, #f5576c);
            }

            .message-content {
                background: rgba(255, 255, 255, 0.05);
                padding: 12px 16px;
                border-radius: 18px;
                max-width: 280px;
                line-height: 1.4;
                border: 1px solid rgba(255, 255, 255, 0.1);
            }

            .user-message .message-content {
                background: linear-gradient(135deg,  #ae52ff 0%, #af68f7 100%);
                color: black;
            }

            .message-content ul {
                margin: 8px 0 0 0;
                padding-left: 20px;
            }

            .message-content li {
                margin-bottom: 4px;
            }

            .chat-input-area {
                border-top: 1px solid rgba(12, 12, 12, 0.92);
                padding: 20px;
            }

            .quick-actions {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 8px;
                margin-bottom: 16px;
            }

            .quick-btn {
                background: rgba(255, 255, 255, 0.1);
                border: 1px solid rgba(9, 9, 9, 0.93);
                color: BLACK;
                padding: 8px 12px;
                border-radius: 20px;
                cursor: pointer;
                font-size: 12px;
                transition: all 0.2s;
                text-align: center;
            }

            .quick-btn:hover {
                background: rgba(255, 255, 255, 0.2);
                transform: translateY(-1px);
            }

            .input-container {
                display: flex;
                gap: 12px;
                align-items: center;
            }

            .chat-input {
                flex: 1;
                background: rgba(255, 255, 255, 0.05);
                border: 1px solid rgba(255, 255, 255, 0.2);
                border-radius: 25px;
                padding: 12px 20px;
                color: black;
                font-size: 14px;
                outline: none;
                transition: border-color 0.2s;
            }

            .chat-input:focus {
                border-color: #667eea;
            }

            .chat-input::placeholder {
                color: rgba(9, 9, 9, 0.6);
            }

            .send-btn {
                background: linear-gradient(135deg,  #edc0e2 0%, #d7b6f8 100%);
                border: none;
                width: 44px;
                height: 44px;
                border-radius: 50%;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.2s;
                font-size: 16px;
            }

            .send-btn:hover {
                transform: scale(1.05);
                box-shadow: 0 4px 15px rgba(187, 196, 235, 0.4);
            }

            .typing-indicator {
                display: flex;
                gap: 4px;
                padding: 12px 16px;
                align-items: center;
            }

            .typing-dot {
                width: 6px;
                height: 6px;
                background: #bac4f2;
                border-radius: 50%;
                animation: typing 1.4s infinite;
            }

            .typing-dot:nth-child(2) { animation-delay: 0.2s; }
            .typing-dot:nth-child(3) { animation-delay: 0.4s; }

            @keyframes pulse {
                0%, 100% { transform: scale(1); }
                50% { transform: scale(1.1); }
            }

            @keyframes slideIn {
                from { opacity: 0; transform: translateY(10px); }
                to { opacity: 1; transform: translateY(0); }
            }

            @keyframes typing {
                0%, 60%, 100% { transform: scale(1); }
                30% { transform: scale(1.2); }
            }

            @keyframes float1 {
                0%, 100% { transform: translateY(0px) rotate(0deg); }
                50% { transform: translateY(-20px) rotate(180deg); }
            }

            @keyframes float2 {
                0%, 100% { transform: translateY(0px) rotate(0deg); }
                50% { transform: translateY(20px) rotate(-180deg); }
            }

            /* Mobile responsiveness */
            @media (max-width: 768px) {
                .chat-window {
                    width: calc(100vw - 40px);
                    height: calc(100vh - 140px);
                    bottom: 80px;
                    right: 20px;
                }

                .quick-actions {
                    grid-template-columns: 1fr;
                }
            }
        `;

        document.head.appendChild(styles);
        document.body.appendChild(chatContainer);
    }

    attachEventListeners() {
        const toggle = document.querySelector('.chat-toggle');
        const closeBtn = document.querySelector('.chat-close');
        const input = document.querySelector('.chat-input');
        const sendBtn = document.querySelector('.send-btn');
        const quickBtns = document.querySelectorAll('.quick-btn');

        toggle.addEventListener('click', () => this.toggleChat());
        closeBtn.addEventListener('click', () => this.toggleChat());

        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });

        sendBtn.addEventListener('click', () => this.sendMessage());

        quickBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = e.target.dataset.action;
                this.handleQuickAction(action);
            });
        });
    }

    toggleChat() {
        const window = document.querySelector('.chat-window');
        this.isOpen = !this.isOpen;
        window.classList.toggle('open', this.isOpen);
    }

    async sendMessage() {
        const input = document.querySelector('.chat-input');
        const message = input.value.trim();

        if (!message) return;

        this.addMessage('user', message);
        input.value = '';

        // Show typing indicator
        this.showTypingIndicator();

        try {
            const response = await this.callAIAPI('chat', { message });
            this.hideTypingIndicator();
            this.addMessage('ai', response.response);
        } catch (error) {
            this.hideTypingIndicator();
            this.addMessage('ai', 'Sorry, I encountered an error. Please try again later.');
            console.error('AI API Error:', error);
        }
    }

    async handleQuickAction(action) {
        const actions = {
            resume: {
                endpoint: 'resume-analysis',
                message: 'Please share your resume content or key details about your experience, and I\'ll analyze it for you.',
                prompt: 'I need help analyzing my resume. Here are my details:'
            },
            interview: {
                endpoint: 'interview-questions',
                message: 'What position are you preparing for? I can generate tailored interview questions.',
                prompt: 'I need interview preparation for:'
            },
            skills: {
                endpoint: 'skill-gap',
                message: 'Tell me about your current skills and your target career, and I\'ll identify skill gaps.',
                prompt: 'My current skills are:'
            },
            courses: {
                endpoint: 'course-recommendations',
                message: 'What skills or career field are you interested in? I can recommend relevant courses.',
                prompt: 'I\'m interested in courses for:'
            }
        };

        const config = actions[action];
        this.addMessage('ai', config.message);

        // Store the action context for the next user message
        this.pendingAction = {
            endpoint: config.endpoint,
            prompt: config.prompt
        };
    }

    async callAIAPI(endpoint, data) {
        try {
            const response = await fetch(`${this.apiUrl}/${endpoint}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    // Add authorization header if user is logged in
                    ...(localStorage.getItem('token') && {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    })
                },
                body: JSON.stringify({
                    ...data,
                    userId: localStorage.getItem('userId') || 'guest',
                    timestamp: new Date().toISOString()
                })
            });

            if (!response.ok) {
                throw new Error(`API call failed: ${response.status}`);
            }

            const result = await response.json();
            return result;
        } catch (error) {
            console.warn('Backend API not available, using fallback responses:', error);
            return this.getFallbackResponse(endpoint, data);
        }
    }

    getFallbackResponse(endpoint, data) {
        const fallbacks = {
            'chat': {
                response: this.getChatFallback(data.message)
            },
            'resume-analysis': {
                analysis: "Resume analysis requires backend connection. Please start the Carvia server with 'npm start' and ensure your OpenAI API key is configured.",
                suggestions: [
                    "Connect to the backend server",
                    "Configure OPENAI_API_KEY in .env file",
                    "Refresh the page to try again"
                ]
            },
            'interview-questions': {
                questions: [
                    "Backend required: Please start the server to get personalized interview questions.",
                    "Sample question: Tell me about yourself and your background.",
                    "Sample question: What are your strengths and weaknesses?",
                    "Sample question: Where do you see yourself in 5 years?"
                ],
                tips: ["Start the Carvia backend server to get AI-generated questions"]
            },
            'skill-gap': {
                gaps: ["Backend connection required for skill gap analysis"],
                recommendations: [
                    "Install Node.js and npm",
                    "Run 'npm install' in the project directory",
                    "Start server with 'npm start'",
                    "Configure OpenAI API key"
                ]
            },
            'course-recommendations': {
                courses: [
                    {
                        title: "Backend Setup Required",
                        description: "Please start the Carvia server to get AI-powered course recommendations",
                        platform: "Local Server",
                        duration: "Setup time: 5-10 minutes"
                    }
                ]
            }
        };

        return fallbacks[endpoint] || { response: "AI feature requires backend connection. Please start the Carvia server." };
    }

    getChatFallback(message) {
        const responses = [
            "I need the backend server to provide intelligent responses. Please start the Carvia server with 'npm start' to enable full AI functionality.",
            "To use AI features, make sure Node.js is installed and run 'npm install' followed by 'npm start' in the project directory.",
            "I'm currently in offline mode. Connect to the backend to get personalized career guidance, resume analysis, and course recommendations.",
            "Backend connection required for AI assistance. Check that your .env file has the OPENAI_API_KEY configured.",
            "For full AI capabilities, please ensure the server is running on http://localhost:5000"
        ];

        // Simple keyword-based responses for common queries
        const lowerMessage = message.toLowerCase();

        if (lowerMessage.includes('resume') || lowerMessage.includes('cv')) {
            return "For resume analysis, please start the backend server. I can help review your resume content, suggest improvements, and identify key skills.";
        }

        if (lowerMessage.includes('interview')) {
            return "For interview preparation, connect to the backend. I can generate tailored questions, provide tips, and help you practice responses.";
        }

        if (lowerMessage.includes('skill') || lowerMessage.includes('gap')) {
            return "Skill gap analysis requires backend connection. I can compare your current skills with job requirements and suggest learning paths.";
        }

        if (lowerMessage.includes('course') || lowerMessage.includes('learn')) {
            return "Course recommendations need the AI backend. I can suggest relevant courses based on your career goals and current skill level.";
        }

        if (lowerMessage.includes('job') || lowerMessage.includes('career')) {
            return "For career guidance, please start the server. I can provide personalized advice based on your background and interests.";
        }

        return responses[Math.floor(Math.random() * responses.length)];
    }

    addMessage(type, content) {
        const messagesContainer = document.querySelector('.chat-messages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}-message`;

        messageDiv.innerHTML = `
            <div class="message-avatar">${type === 'ai' ? '🤖' : '👤'}</div>
            <div class="message-content">${this.formatMessage(content)}</div>
        `;

        messagesContainer.appendChild(messageDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;

        this.messages.push({ type, content, timestamp: new Date() });
        this.saveChatHistory();
    }

    formatMessage(content) {
        // Convert line breaks to <br> tags
        return content.replace(/\n/g, '<br>');
    }

    showTypingIndicator() {
        const messagesContainer = document.querySelector('.chat-messages');
        const indicator = document.createElement('div');
        indicator.className = 'message ai-message typing-indicator';
        indicator.innerHTML = `
            <div class="message-avatar">🤖</div>
            <div class="typing-indicator">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        `;

        this.typingIndicator = indicator;
        messagesContainer.appendChild(indicator);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    hideTypingIndicator() {
        if (this.typingIndicator) {
            this.typingIndicator.remove();
            this.typingIndicator = null;
        }
    }

    saveChatHistory() {
        try {
            localStorage.setItem('carvia-chat-history', JSON.stringify(this.messages));
        } catch (error) {
            console.warn('Could not save chat history:', error);
        }
    }

    loadChatHistory() {
        try {
            const history = localStorage.getItem('carvia-chat-history');
            if (history) {
                this.messages = JSON.parse(history);
                // Optionally restore recent messages
                const recentMessages = this.messages.slice(-5); // Last 5 messages
                recentMessages.forEach(msg => {
                    this.addMessage(msg.type, msg.content, false); // Don't save again
                });
            }
        } catch (error) {
            console.warn('Could not load chat history:', error);
        }
    }
}

// Initialize the chat widget when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new CarviaAIChat();
});

// Export for potential use in other scripts
window.CarviaAIChat = CarviaAIChat;