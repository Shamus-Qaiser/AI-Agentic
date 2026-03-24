import axios from 'axios';

// API base URL
const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, 
  headers: {
    'Content-Type': 'application/json',
  }
});

// API functions
export const agentAPI = {
  // Get all agents
  getAgents: () => api.get('/agents'),
  
  // Execute task with agent
  executeTask: (task, agentType = 'auto') => 
    api.post('/execute', { task, agent_type: agentType }),
  
  // Chat with specific agent
  chatWithAgent: (message, agentId) => 
    api.post('/chat', { message, agent_id: agentId }),
  
  // Multi-agent workflow
  multiAgentWorkflow: (task, agents = ['planner', 'research', 'coding']) =>
    api.post('/multi-agent', { task, agents }),
  
  // Get task history
  getTasks: (limit = 10, offset = 0) =>
    api.get('/tasks', { params: { limit, offset } }),
  
  // Get conversation history
  getConversations: (agentId, limit = 20) =>
    api.get('/conversations', { params: { agent_id: agentId, limit } }),
  
  // System status
  getSystemStatus: () => api.get('/status'),

  // Upload file (Updated with agent_id parameter)
  uploadFile: (file, fileType, agentId = 'research') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', fileType);
    formData.append('agent_id', agentId); 
    
    return api.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  
  generateImage: (prompt) => 
    api.post('/generate-image', { prompt }, { timeout: 60000 }),

  generateMusic: (prompt) => 
    api.post('/generate-music', { prompt }, { timeout: 120000 }),

  // Voice Interaction Endpoints
  startVoice: () => api.post('/voice/start'),
  stopVoice: () => api.post('/voice/stop'),
  speakVoice: (text) => api.post('/voice/speak', { text }),

  // Background Task Endpoints
  createBackgroundTask: (task, agentType = 'research') => 
    api.post('/task/background', { task, agent_type: agentType }),
  
  getTaskStatus: (taskId) => 
    api.get(`/task/status/${taskId}`)
};

export default api;