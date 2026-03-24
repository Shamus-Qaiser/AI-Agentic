import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Paper,
  TextField,
  IconButton,
  Typography,
  Avatar,
  List,
  ListItem,
  CircularProgress,
  Chip,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Alert,
  Select,
  FormControl,
  InputLabel,
  Fade,
  Divider,
  Stack,
  Button,
  Collapse,
  Snackbar
} from '@mui/material';
import {
  Send as SendIcon,
  SmartToy as BotIcon,
  Person as PersonIcon,
  Mic as MicIcon,
  MicOff as MicOffIcon,
  AttachFile as AttachFileIcon,
  Image as ImageIcon,
  Description as DescriptionIcon,
  Code as CodeIcon,
  ContentCopy as ContentCopyIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  Psychology as PsychologyIcon,
  TravelExplore as SearchIcon,
  CloudQueue as CloudIcon,
  Lightbulb as LightbulbIcon,
  Assignment as TaskIcon,
  Edit as EditIcon,
  AutoAwesome as SparklesIcon,
  KeyboardArrowDown as ExpandMoreIcon,
  KeyboardArrowUp as ExpandLessIcon,
  Add as AddIcon,
  MusicNote as MusicNoteIcon
} from '@mui/icons-material';
import VoiceInput from './VoiceInput';
import FileUpload from './FileUpload';
import { agentAPI } from '../services/api';

const ChatInterface = ({ conversation, onNewMessage, darkMode }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [selectedAgent, setSelectedAgent] = useState('research');
  const [loading, setLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [error, setError] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [agentTyping, setAgentTyping] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('connected');
  const [deepThink, setDeepThink] = useState(false);
  const [searchEnabled, setSearchEnabled] = useState(true);
  const [proactiveSuggestions, setProactiveSuggestions] = useState([]);
  const [taskProcessing, setTaskProcessing] = useState(false);
  const [taskId, setTaskId] = useState(null);
  const [taskStatus, setTaskStatus] = useState(null);
  const [showTaskStatus, setShowTaskStatus] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [expandedMessages, setExpandedMessages] = useState({}); 

  const [anchorElAttach, setAnchorElAttach] = useState(null);
  const [anchorElTools, setAnchorElTools] = useState(null);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);
  const initialLoadDone = useRef(false);
  const streamIntervalRef = useRef(null);

  const attachMenuOpen = Boolean(anchorElAttach);
  const toolsMenuOpen = Boolean(anchorElTools);

  const agents = [
    { id: 'research', name: 'Research Agent', icon: '🔍', color: '#6366f1' },
    { id: 'coding', name: 'Coding Agent', icon: '💻', color: '#ec4899' },
    { id: 'planner', name: 'Planner Agent', icon: '📋', color: '#10a37f' }
  ];

  useEffect(() => {
    if (!initialLoadDone.current) {
      loadConversationHistory();
      initialLoadDone.current = true;
    }
  }, []);

  useEffect(() => {
    if (conversation) {
      if (conversation.messages) {
        setMessages(conversation.messages);
      } else {
        const formatted = [];
        if (conversation.user_message) {
          formatted.push({ role: 'user', content: conversation.user_message, timestamp: conversation.timestamp });
        }
        if (conversation.agent_response) {
          formatted.push({ role: 'assistant', content: conversation.agent_response, timestamp: conversation.timestamp, agent: conversation.agent_id });
        }
        setMessages(formatted);
      }
    } else {
      setMessages([]);
    }
  }, [conversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamingContent, agentTyping]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadConversationHistory = async () => {
    try {
      setLoadingHistory(true);
      setConnectionStatus('connecting');
      const response = await agentAPI.getConversations(selectedAgent, 50);
      if (response.data.success) {
        const valid = response.data.conversations.filter(conv => conv.user_message && conv.user_message.trim() !== '' && conv.agent_response);
        const historyMessages = valid.flatMap(conv => [
          { role: 'user', content: conv.user_message, timestamp: conv.timestamp },
          { role: 'assistant', content: conv.agent_response, timestamp: conv.timestamp, agent: selectedAgent }
        ]);
        setMessages(historyMessages.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)));
        setConnectionStatus('connected');
      }
    } catch (error) {
      console.error('Error loading history:', error);
      setConnectionStatus('offline');
    } finally {
      setLoadingHistory(false);
    }
  };

  const generateSuggestions = (agentResponse) => {
    const suggestions = [];
    if (agentResponse.toLowerCase().includes('clinical trial')) {
      suggestions.push("Would you like to see more trials?");
      suggestions.push("Compare with competitors?");
    } else if (agentResponse.toLowerCase().includes('drug')) {
      suggestions.push("Want side effect profile?");
      suggestions.push("Check pricing information?");
    } else if (agentResponse.toLowerCase().includes('market')) {
      suggestions.push("Analyze competitors?");
      suggestions.push("Create market entry strategy?");
    } else {
      suggestions.push("Need more details?");
      suggestions.push("Explain this simply?");
    }
    setProactiveSuggestions(suggestions.slice(0, 3));
  };

  const speakText = async (text) => {
    try {
      await fetch('http://localhost:5000/api/voice/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });
    } catch (error) {
      console.error('Voice speak error:', error);
    }
  };

  const streamResponse = (fullText, askForVoice) => {
    if (streamIntervalRef.current) {
      clearInterval(streamIntervalRef.current);
    }

    setIsStreaming(true);
    setStreamingContent('');
    
    const allWords = fullText.split(' ');
    
    let wordIndex = 0;
    streamIntervalRef.current = setInterval(() => {
      if (wordIndex < allWords.length) {
        wordIndex++;
        setStreamingContent(allWords.slice(0, wordIndex).join(' '));
      } else {
        clearInterval(streamIntervalRef.current);
        setIsStreaming(false);
        
        const finalMessage = {
          role: 'assistant',
          content: fullText,
          timestamp: new Date().toISOString(),
          agent: selectedAgent
        };
        setMessages(prev => [...prev, finalMessage]);
        setStreamingContent('');
        generateSuggestions(fullText);
        if (onNewMessage) onNewMessage();
      }
    }, 250); 

    if (askForVoice || isListening) {
      speakText(fullText);
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input, timestamp: new Date().toISOString() };
    setMessages(prev => [...prev, userMessage]);
    
    const askForVoice = input.toLowerCase().includes('in voice') || 
                        input.toLowerCase().includes('speak') ||
                        input.toLowerCase().includes('say it');

    const actualInput = input;
    
    setInput('');
    setLoading(true);
    setAgentTyping(true);
    setError(null);
    setProactiveSuggestions([]);

    try {
      const response = await agentAPI.chatWithAgent(actualInput, selectedAgent);
      if (response.data.success) {
        setAgentTyping(false);
        streamResponse(response.data.response, askForVoice);
      } else {
        setError(response.data.error || 'Failed to get response');
        setAgentTyping(false);
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to send message');
      setConnectionStatus('offline');
      setAgentTyping(false);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleVoiceToggle = async () => {
    setIsListening(!isListening);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  const handleEditMessage = (text) => {
    setInput(text);
    inputRef.current?.focus();
  };

  const toggleExpand = (idx) => {
    setExpandedMessages(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const clearChat = () => {
    setMessages([]);
    setStreamingContent('');
    if (streamIntervalRef.current) clearInterval(streamIntervalRef.current);
  };

  const handleAttachClick = (event) => setAnchorElAttach(event.currentTarget);
  const handleAttachClose = () => setAnchorElAttach(null);

  const handleToolsClick = (event) => setAnchorElTools(event.currentTarget);
  const handleToolsClose = () => setAnchorElTools(null);

  const triggerFileUpload = () => {
    handleAttachClose();
    fileInputRef.current?.click();
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setMessages(prev => [...prev, { role: 'user', content: `[Uploading File]: ${file.name}`, timestamp: new Date().toISOString() }]);
    setAgentTyping(true);

    try {
      await agentAPI.uploadFile(file, 'document', selectedAgent);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: `File "${file.name}" has been successfully uploaded and processed.`, 
        timestamp: new Date().toISOString(), 
        agent: selectedAgent 
      }]);
    } catch (error) {
      setSnackbarMessage("Failed to upload file.");
    } finally {
      setAgentTyping(false);
      event.target.value = ''; 
    }
  };

  const handleGenerateImage = async () => {
    handleToolsClose();
    if (!input.trim()) {
      setSnackbarMessage("Please enter a prompt first to generate an image.");
      return;
    }
    
    const prompt = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: `[Generate Image]: ${prompt}`, timestamp: new Date().toISOString() }]);
    setAgentTyping(true);

    try {
      const response = await agentAPI.generateImage(prompt);
      
      let imageUrl = null;
      
      if (response.data.image) {
        // If backend returns base64 image directly
        imageUrl = response.data.image;
      } else if (response.data.image_url) {
        // If backend returns URL
        imageUrl = response.data.image_url;
      } else if (response.data.url) {
        // If backend returns URL in url field
        imageUrl = response.data.url;
      }
      
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'Here is your generated image based on your prompt:', 
        mediaUrl: imageUrl, 
        mediaType: 'image',
        timestamp: new Date().toISOString(), 
        agent: selectedAgent 
      }]);
    } catch (error) {
      setSnackbarMessage("Failed to generate image.");
      console.error('Image generation error:', error);
    } finally {
      setAgentTyping(false);
    }
  };

  const handleGenerateMusic = async () => {
    handleToolsClose();
    if (!input.trim()) {
      setSnackbarMessage("Please enter a prompt first to generate music.");
      return;
    }
    
    const prompt = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: `[Generate Music]: ${prompt}`, timestamp: new Date().toISOString() }]);
    setAgentTyping(true);

    try {
      const response = await agentAPI.generateMusic(prompt);
      
      let audioUrl = null;
      
      if (response.data.audio) {
        audioUrl = response.data.audio;
      } else if (response.data.audio_url) {
        audioUrl = response.data.audio_url;
      }
      
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'Here is your generated music track:', 
        mediaUrl: audioUrl, 
        mediaType: 'audio',
        timestamp: new Date().toISOString(), 
        agent: selectedAgent 
      }]);
    } catch (error) {
      setSnackbarMessage("Failed to generate music.");
      console.error('Music generation error:', error);
    } finally {
      setAgentTyping(false);
    }
  };

  const getAgentColor = (agentId) => agents.find(a => a.id === agentId)?.color || '#6366f1';
  const getAgentIcon = (agentId) => agents.find(a => a.id === agentId)?.icon || '🤖';
  const formatTime = (timestamp) => new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const renderMessageContent = (content, msgIdx, role) => {
    const isLong = content.length > 400;
    const isExpanded = expandedMessages[msgIdx];
    
    if (!isLong) return content;
    
    const fadeColor = role === 'user' 
      ? (darkMode ? '#3b82f6' : '#2563eb') 
      : (darkMode ? '#1f1f2a' : '#ffffff');

    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Collapse in={isExpanded} collapsedSize={120} sx={{ position: 'relative', width: '100%' }}>
          {content}
          {!isExpanded && (
            <Box sx={{
              position: 'absolute', bottom: 0, left: 0, right: 0, height: '60px',
              background: `linear-gradient(transparent, ${fadeColor})`,
            }} />
          )}
        </Collapse>
        <IconButton 
          size="small" 
          onClick={() => toggleExpand(msgIdx)} 
          sx={{ 
            mt: 1.5, 
            color: role === 'user' ? '#fff' : 'primary.main', 
            bgcolor: role === 'user' ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.05)', 
            '&:hover': { bgcolor: role === 'user' ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.1)' } 
          }}
        >
          {isExpanded ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
        </IconButton>
      </Box>
    );
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', position: 'relative', bgcolor: darkMode ? '#000000' : '#f4f6f8' }}>
      
      <input type="file" ref={fileInputRef} onChange={handleFileUpload} style={{ display: 'none' }} />
      <Snackbar 
        open={Boolean(snackbarMessage)} autoHideDuration={4000} onClose={() => setSnackbarMessage('')} 
        message={snackbarMessage} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      />
      
      <Paper elevation={0} sx={{ 
        p: 2, 
        backdropFilter: 'blur(12px)', 
        bgcolor: darkMode ? 'rgba(17, 17, 24, 0.8)' : 'rgba(255, 255, 255, 0.8)', 
        borderBottom: `1px solid ${darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'}`,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        zIndex: 10
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ bgcolor: getAgentColor(selectedAgent), width: 42, height: 42, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
            {getAgentIcon(selectedAgent)}
          </Avatar>
          <Box>
            <Typography variant="h6" sx={{ color: darkMode ? '#fff' : '#111', fontSize: '1.1rem', fontWeight: 700, letterSpacing: '-0.3px' }}>
              {agents.find(a => a.id === selectedAgent)?.name}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#10a37f', boxShadow: '0 0 8px #10a37f' }} />
              <Typography variant="caption" sx={{ color: darkMode ? 'rgba(255,255,255,0.6)' : 'text.secondary', fontWeight: 500 }}>
                {loadingHistory ? 'Syncing...' : 'Online & Ready'}
              </Typography>
            </Box>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <Select
              value={selectedAgent}
              onChange={(e) => { setSelectedAgent(e.target.value); setTimeout(() => loadConversationHistory(), 100); }}
              sx={{ 
                height: 36, borderRadius: 2, color: darkMode ? '#fff' : '#000', 
                fontWeight: 600, fontSize: '0.85rem',
                '& .MuiOutlinedInput-notchedOutline': { borderColor: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }
              }}
            >
              {agents.map(agent => (
                <MenuItem key={agent.id} value={agent.id} sx={{ fontSize: '0.9rem', fontWeight: 500 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><span>{agent.icon}</span>{agent.name}</Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Tooltip title="Clear chat"><IconButton onClick={clearChat} size="small" sx={{ color: darkMode ? '#fff' : '#666', bgcolor: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }}><DeleteIcon fontSize="small" /></IconButton></Tooltip>
        </Box>
      </Paper>

      <Box sx={{ flexGrow: 1, overflow: 'auto', p: 3, scrollBehavior: 'smooth' }}>
        <List sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {messages.map((msg, idx) => (
            <Fade in timeout={400} key={idx}>
              <ListItem sx={{ flexDirection: 'column', alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start', px: 0, py: 0 }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, maxWidth: '85%', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
                  
                
                  <Avatar sx={{ 
                    bgcolor: msg.role === 'user' ? '#111' : getAgentColor(msg.agent || selectedAgent), 
                    width: 36, height: 36, boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
                  }}>
                    {msg.role === 'user' ? <PersonIcon fontSize="small" /> : getAgentIcon(msg.agent || selectedAgent)}
                  </Avatar>

                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start', width: '100%' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5, px: 0.5 }}>
                      <Typography variant="caption" sx={{ color: darkMode ? 'rgba(255,255,255,0.5)' : '#888', fontWeight: 600 }}>
                        {msg.role === 'user' ? 'You' : agents.find(a => a.id === (msg.agent || selectedAgent))?.name}
                      </Typography>
                      <Typography variant="caption" sx={{ color: darkMode ? 'rgba(255,255,255,0.3)' : '#bbb' }}>{formatTime(msg.timestamp)}</Typography>
                    </Box>
                    
                 
                    <Paper elevation={0} sx={{ 
                      p: 2.5, 
                      bgcolor: msg.role === 'user' ? (darkMode ? '#3b82f6' : '#2563eb') : (darkMode ? '#1f1f2a' : '#ffffff'), 
                      color: msg.role === 'user' ? '#fff' : (darkMode ? '#e2e8f0' : '#1e293b'), 
                      borderRadius: msg.role === 'user' ? '20px 20px 4px 20px' : '20px 20px 20px 4px', 
                      border: msg.role === 'user' ? 'none' : `1px solid ${darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'}`, 
                      boxShadow: msg.role === 'user' ? '0 4px 15px rgba(37, 99, 235, 0.2)' : '0 4px 20px rgba(0,0,0,0.03)',
                      maxWidth: '100%',
                      width: 'fit-content'
                    }}>
                      <Typography variant="body1" sx={{ fontSize: '0.95rem', lineHeight: 1.7, whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
                        {renderMessageContent(msg.content, idx, msg.role)}
                      </Typography>
                      
                      {msg.mediaType === 'image' && msg.mediaUrl && (
                        <Box mt={2} borderRadius={2} overflow="hidden" boxShadow="0 4px 12px rgba(0,0,0,0.2)">
                          <img 
                            src={msg.mediaUrl} 
                            alt="Generated AI" 
                            style={{ 
                              width: '100%', 
                              maxWidth: '400px', 
                              display: 'block',
                              borderRadius: '8px'
                            }} 
                            onError={(e) => {
                              console.error('Image failed to load:', msg.mediaUrl);
                              e.target.style.display = 'none';
                            }}
                          />
                        </Box>
                      )}

                      {msg.mediaType === 'audio' && msg.mediaUrl && (
                        <Box mt={2}>
                          <audio controls style={{ width: '100%', maxWidth: '300px' }}>
                            <source src={msg.mediaUrl} type="audio/mpeg" />
                            Your browser does not support the audio element.
                          </audio>
                        </Box>
                      )}

                    </Paper>

                    <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5, opacity: 0.6, '&:hover': { opacity: 1 }, transition: 'opacity 0.2s' }}>
                      <Tooltip title="Copy text">
                        <IconButton size="small" onClick={() => copyToClipboard(msg.content)}>
                          <ContentCopyIcon sx={{ fontSize: '1rem', color: darkMode ? '#aaa' : '#666' }} />
                        </IconButton>
                      </Tooltip>
                      {msg.role === 'user' && (
                        <Tooltip title="Edit & Retry">
                          <IconButton size="small" onClick={() => handleEditMessage(msg.content)}>
                            <EditIcon sx={{ fontSize: '1rem', color: darkMode ? '#aaa' : '#666' }} />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Box>

                  </Box>
                </Box>
              </ListItem>
            </Fade>
          ))}

          {agentTyping && !isStreaming && (
            <Fade in>
              <ListItem sx={{ justifyContent: 'flex-start', px: 0 }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                  <Avatar sx={{ width: 36, height: 36, bgcolor: 'transparent', border: `1px solid ${getAgentColor(selectedAgent)}` }}>
                    <SparklesIcon sx={{ color: getAgentColor(selectedAgent), animation: 'spin 4s linear infinite' }} />
                  </Avatar>
                  <Paper elevation={0} sx={{ 
                    p: 2, borderRadius: '20px 20px 20px 4px', 
                    bgcolor: darkMode ? '#1a1a24' : '#f8fafc',
                    border: `1px solid ${darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'}`,
                    display: 'flex', alignItems: 'center', gap: 2
                  }}>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: getAgentColor(selectedAgent), display: 'flex', alignItems: 'center', gap: 1 }}>
                      {deepThink ? 'Deep Analyzing...' : 'Generating response...'}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <Box sx={{ width: 6, height: 6, bgcolor: getAgentColor(selectedAgent), borderRadius: '50%', animation: 'bounce 1.4s infinite ease-in-out both' }} />
                      <Box sx={{ width: 6, height: 6, bgcolor: getAgentColor(selectedAgent), borderRadius: '50%', animation: 'bounce 1.4s infinite ease-in-out both', animationDelay: '0.2s' }} />
                      <Box sx={{ width: 6, height: 6, bgcolor: getAgentColor(selectedAgent), borderRadius: '50%', animation: 'bounce 1.4s infinite ease-in-out both', animationDelay: '0.4s' }} />
                    </Box>
                  </Paper>
                </Box>
              </ListItem>
            </Fade>
          )}

      
          {isStreaming && streamingContent && (
             <ListItem sx={{ flexDirection: 'column', alignItems: 'flex-start', px: 0 }}>
               <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, maxWidth: '85%' }}>
                 <Avatar sx={{ bgcolor: getAgentColor(selectedAgent), width: 36, height: 36, boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
                   {getAgentIcon(selectedAgent)}
                 </Avatar>
                 <Paper elevation={0} sx={{ 
                   p: 2.5, bgcolor: darkMode ? '#1f1f2a' : '#ffffff', 
                   color: darkMode ? '#e2e8f0' : '#1e293b', 
                   borderRadius: '20px 20px 20px 4px', 
                   border: `1px solid ${darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'}`,
                   boxShadow: '0 4px 20px rgba(0,0,0,0.03)'
                 }}>
                   <Typography variant="body1" sx={{ fontSize: '0.95rem', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
                     {streamingContent}
                     <span className="cursor" style={{ display: 'inline-block', width: '4px', height: '1.2em', backgroundColor: getAgentColor(selectedAgent), marginLeft: '4px', borderRadius: '2px', verticalAlign: 'middle' }} />
                   </Typography>
                 </Paper>
               </Box>
             </ListItem>
          )}
          <div ref={messagesEndRef} />
        </List>
      </Box>

      {proactiveSuggestions.length > 0 && (
        <Box sx={{ px: 3, pb: 2 }}>
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
            {proactiveSuggestions.map((suggestion, idx) => (
              <Chip
                key={idx} label={suggestion} onClick={() => setInput(suggestion)}
                icon={<LightbulbIcon fontSize="small" />}
                sx={{
                  bgcolor: darkMode ? 'rgba(99,102,241,0.15)' : '#eef2ff',
                  color: darkMode ? '#a5b4fc' : '#4f46e5',
                  fontWeight: 600, border: 'none', borderRadius: 2, cursor: 'pointer',
                  '&:hover': { bgcolor: darkMode ? 'rgba(99,102,241,0.25)' : '#e0e7ff', transform: 'translateY(-2px)' },
                  transition: 'all 0.2s'
                }}
              />
            ))}
          </Stack>
        </Box>
      )}

    
      <Paper elevation={0} sx={{ 
        p: 2.5, pb: 3,
        bgcolor: darkMode ? 'rgba(17, 17, 24, 0.9)' : 'rgba(255, 255, 255, 0.9)', 
        backdropFilter: 'blur(20px)',
        borderTop: `1px solid ${darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'}`
      }}>
        
       
        <Box sx={{ display: 'flex', gap: 1, mb: 1.5, px: 0.5 }}>
          <Tooltip title="DeepThink">
            <Chip
              label="DeepThink" size="small"
              onClick={() => setDeepThink(!deepThink)}
              icon={<PsychologyIcon fontSize="small" />}
              sx={{
                height: 28, fontWeight: 600,
                bgcolor: deepThink ? '#8b5cf6' : (darkMode ? 'rgba(255,255,255,0.05)' : '#f1f5f9'),
                color: deepThink ? 'white' : (darkMode ? '#aaa' : '#64748b'),
                '&:hover': { bgcolor: deepThink ? '#7c3aed' : (darkMode ? 'rgba(255,255,255,0.1)' : '#e2e8f0') }
              }}
            />
          </Tooltip>
          <Tooltip title="Web Search">
            <Chip
              label="Search" size="small"
              onClick={() => setSearchEnabled(!searchEnabled)}
              icon={<SearchIcon fontSize="small" />}
              sx={{
                height: 28, fontWeight: 600,
                bgcolor: searchEnabled ? '#3b82f6' : (darkMode ? 'rgba(255,255,255,0.05)' : '#f1f5f9'),
                color: searchEnabled ? 'white' : (darkMode ? '#aaa' : '#64748b'),
                '&:hover': { bgcolor: searchEnabled ? '#2563eb' : (darkMode ? 'rgba(255,255,255,0.1)' : '#e2e8f0') }
              }}
            />
          </Tooltip>
        </Box>

        <Box sx={{ 
          display: 'flex', alignItems: 'flex-end', gap: 1.5, 
          bgcolor: darkMode ? '#111' : '#f8fafc', 
          p: 1, borderRadius: '24px', 
          border: `1px solid ${darkMode ? 'rgba(255,255,255,0.1)' : '#e2e8f0'}`,
          boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)'
        }}>

          <IconButton onClick={handleAttachClick} sx={{ color: darkMode ? '#888' : '#94a3b8', ml: 0.5 }}>
            <AddIcon />
          </IconButton>
          <Menu
            anchorEl={anchorElAttach}
            open={attachMenuOpen}
            onClose={handleAttachClose}
            anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
            transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}
          >
            <MenuItem onClick={triggerFileUpload}>
              <ListItemIcon><ImageIcon fontSize="small" /></ListItemIcon>
              <ListItemText>Upload Image</ListItemText>
            </MenuItem>
            <MenuItem onClick={triggerFileUpload}>
              <ListItemIcon><AttachFileIcon fontSize="small" /></ListItemIcon>
              <ListItemText>Upload Document</ListItemText>
            </MenuItem>
            <MenuItem onClick={handleAttachClose}>
              <ListItemIcon><CloudIcon fontSize="small" /></ListItemIcon>
              <ListItemText>Add from Drive</ListItemText>
            </MenuItem>
          </Menu>

          <Tooltip title="Tools">
            <IconButton onClick={handleToolsClick} sx={{ color: darkMode ? '#888' : '#94a3b8' }}>
              <SparklesIcon />
            </IconButton>
          </Tooltip>
          <Menu
            anchorEl={anchorElTools}
            open={toolsMenuOpen}
            onClose={handleToolsClose}
            anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
            transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}
          >
            <MenuItem onClick={handleGenerateImage}>
              <ListItemIcon><ImageIcon fontSize="small" /></ListItemIcon>
              <ListItemText>Generate Image</ListItemText>
            </MenuItem>
            <MenuItem onClick={handleGenerateMusic}>
              <ListItemIcon><MusicNoteIcon fontSize="small" /></ListItemIcon>
              <ListItemText>Generate Music</ListItemText>
            </MenuItem>
          </Menu>
          
          <TextField
            inputRef={inputRef}
            fullWidth multiline maxRows={5}
            placeholder="Type your prompt here..."
            value={input} onChange={(e) => setInput(e.target.value)} onKeyPress={handleKeyPress}
            variant="standard"
            InputProps={{ disableUnderline: true, sx: { color: darkMode ? '#fff' : '#000', py: 1.5, fontSize: '1rem' } }}
          />

          <IconButton onClick={handleVoiceToggle} sx={{ color: isListening ? '#ef4444' : (darkMode ? '#888' : '#94a3b8') }}>
            {isListening ? <MicIcon sx={{ animation: 'pulse 1.5s infinite' }} /> : <MicIcon />}
          </IconButton>

          <IconButton 
            onClick={handleSend} 
            disabled={!input.trim()} 
            sx={{ 
              bgcolor: input.trim() ? (darkMode ? '#3b82f6' : '#2563eb') : 'transparent',
              color: input.trim() ? '#fff' : (darkMode ? '#444' : '#cbd5e1'),
              mb: 0.5, mr: 0.5, p: 1.2,
              '&:hover': { bgcolor: input.trim() ? (darkMode ? '#2563eb' : '#1d4ed8') : 'transparent' },
              transition: 'all 0.3s'
            }}
          >
            <SendIcon fontSize="small" sx={{ ml: 0.3 }} />
          </IconButton>
        </Box>
      </Paper>

   
      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-6px); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.1); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .cursor { animation: blink 1s infinite; }
        @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
      `}</style>
    </Box>
  );
};

export default ChatInterface;