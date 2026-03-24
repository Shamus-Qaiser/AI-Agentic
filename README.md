AI Agentic Platform
Project Overview
A next-generation multi-agent AI platform where three specialized agents work together to solve complex tasks autonomously.

 Features
3 Intelligent Agents: Research, Coding, and Planner agents

Multi-Agent Collaboration: Agents work together on complex tasks

Memory System: Remembers past conversations

Real-time Chat: Interactive chat with any agent

Task Management: Track and manage all tasks

Dark/Light Mode: Modern UI with theme switching

Web Search: Real-time internet search

Code Execution: Safely run code in isolated environment

 Technology Stack
Backend
Python 3.8+

Flask 3.0

Flask-CORS

Flask-SQLAlchemy

OpenAI 0.28.0

LangChain 0.0.346

SQLite Database

Frontend
React 18.2

Material-UI v5

Axios

React Router

 Installation
Prerequisites
Python 3.8 or higher

Node.js 18 or higher

Git

Step 1: Clone Repository
bash
git clone https://github.com/yourusername/ai-agentic-platform.git
cd ai-agentic-platform
Step 2: Backend Setup
bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

pip install -r requirements.txt
Step 3: Frontend Setup
bash
cd frontend
npm install
 Configuration
Create .env file in backend/ folder:

env
OPENAI_API_KEY=sk-your-openai-key-here
SERPAPI_API_KEY=your-serpapi-key-here
FLASK_ENV=development
SECRET_KEY=your-secret-key
DATABASE_URL=sqlite:///agents.db
PORT=5000
 Running the Application
Start Backend
bash
cd backend
python run.py
Backend will run at: http://localhost:5000

Start Frontend
bash
cd frontend
npm start
Frontend will run at: http://localhost:3000

 API Endpoints
Method	Endpoint	Description
GET	/	Welcome message
GET	/api/status	System status
GET	/api/agents	List all agents
POST	/api/execute	Execute task
POST	/api/chat	Chat with agent
GET	/api/tasks	Get task history
GET	/api/conversations	Get chat history
POST	/api/multi-agent	Multi-agent workflow
GET	/api/debug	Debug information
 Testing
Backend Testing
bash
# Test status
curl http://localhost:5000/api/status

# Test agents
curl http://localhost:5000/api/agents
Frontend Testing
bash
cd frontend
npm test
 Project Structure
text
ai-agentic-platform/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── config.py
│   │   ├── models.py
│   │   ├── routes.py
│   │   ├── agents/
│   │   ├── tools/
│   │   └── utils/
│   ├── .env
│   ├── requirements.txt
│   └── run.py
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   ├── services/
    │   ├── pages/
    │   ├── App.js
    │   └── index.js
    ├── package.json
    └── README.md
     Troubleshooting
Common Issues
Problem	Solution
CORS Error	Check CORS settings in __init__.py
OpenAI Quota	Add payment method in OpenAI dashboard
Port in use	Change port in run.py
Database error	Delete agents.db and restart
Module not found	Run pip install -r requirements.txt
Quick Debug Commands
bash
# Check Python version
python --version = 3.10

# Check Node version
node --version

# Check port 5000
netstat -ano | findstr :5000

 Contact
Email:hafizmuhammadmusab8@gmail.com

