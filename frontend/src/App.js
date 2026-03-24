import React, { useState, useEffect } from 'react';
import {
  Box,
  CssBaseline,
  ThemeProvider,
  createTheme,
  Drawer,
  Typography,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Avatar,
  Menu,
  MenuItem,
  Chip,
  Alert,
  CircularProgress,
  TextField,
  Button,
  Paper,
  Fade
} from '@mui/material';
import {
  Menu as MenuIcon,
  ChevronLeft as ChevronLeftIcon,
  Dashboard as DashboardIcon,
  Chat as ChatIcon,
  Assignment as TaskIcon,
  Store as StoreIcon,
  History as HistoryIcon,
  Settings as SettingsIcon,
  DarkMode as DarkModeIcon,
  LightMode as LightModeIcon,
  Logout as LogoutIcon,
  Person as PersonIcon,
  Lock as LockIcon,
  Email as EmailIcon
} from '@mui/icons-material';
import { agentAPI } from './services/api';
import ChatInterface from './components/ChatInterface';
import AgentDashboard from './components/AgentDashboard';
import TaskManager from './components/TaskManager';
import EcommerceAgent from './components/EcommerceAgent';

// Modern Light Theme
const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#6366f1', light: '#818cf8', dark: '#4f46e5' },
    secondary: { main: '#ec4899', light: '#f472b6', dark: '#db2777' },
    background: { default: '#f8fafc', paper: '#ffffff' },
    text: { primary: '#0f172a', secondary: '#475569' },
  },
  typography: {
    fontFamily: '"Inter", "SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    h6: { fontSize: '1.1rem', fontWeight: 600 },
    body1: { fontSize: '1rem', lineHeight: 1.6 },
    body2: { fontSize: '0.95rem', lineHeight: 1.5 },
  },
  shape: { borderRadius: 16 },
});

// Modern Dark Theme
const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#818cf8', light: '#a5b4fc', dark: '#6366f1' },
    secondary: { main: '#f472b6', light: '#f9a8d4', dark: '#ec4899' },
    background: { default: '#0a0a0f', paper: '#111118' },
    text: { primary: '#f1f5f9', secondary: '#94a3b8' },
  },
  typography: {
    fontFamily: '"Inter", "SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    h6: { fontSize: '1.1rem', fontWeight: 600 },
    body1: { fontSize: '1rem', lineHeight: 1.6 },
    body2: { fontSize: '0.95rem', lineHeight: 1.5 },
  },
  shape: { borderRadius: 16 },
});

function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeView, setActiveView] = useState('chat');
  const [systemStatus, setSystemStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [currentConversation, setCurrentConversation] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    if (isLoggedIn) {
      checkSystemStatus();
      loadConversations();
    }
  }, [isLoggedIn]);

  const checkSystemStatus = async () => {
    try {
      setLoading(true);
      const response = await agentAPI.getSystemStatus();
      if (response.data.success) {
        setSystemStatus(response.data);
        setError(null);
      }
    } catch (err) {
      setError('Backend connection failed');
    } finally {
      setLoading(false);
    }
  };

  const loadConversations = async () => {
    try {
      const response = await agentAPI.getConversations();
      if (response.data.success) {
        const valid = response.data.conversations.filter(
          conv => conv.user_message && conv.user_message.trim() !== ''
        );
        setConversations(valid);
      }
    } catch (error) {
      console.error('Error loading conversations:', error);
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (loginEmail && loginPassword) {
      setIsLoggedIn(true);
      setLoginError('');
    } else {
      setLoginError('Please enter email and password');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setLoginEmail('');
    setLoginPassword('');
    setCurrentConversation(null);
  };

  const handleNewChat = () => {
    setCurrentConversation(null);
    setActiveView('chat');
  };

  const handleSelectConversation = (conv) => {
    setCurrentConversation(conv);
    setActiveView('chat');
  };

  const sidebarWidth = 280;

  const navigationItems = [
    { id: 'chat', label: 'Chat', icon: <ChatIcon /> },
    { id: 'dashboard', label: 'Dashboard', icon: <DashboardIcon /> },
    { id: 'tasks', label: 'Tasks', icon: <TaskIcon /> },
    { id: 'ecommerce', label: 'E-commerce', icon: <StoreIcon /> },
  ];

  // Login Screen
  if (!isLoggedIn) {
    return (
      <ThemeProvider theme={darkMode ? darkTheme : lightTheme}>
        <CssBaseline />
        <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: darkMode ? '#0a0a0f' : '#f8fafc' }}>
          <Fade in timeout={1000}>
            <Paper elevation={24} sx={{ p: 4, width: '100%', maxWidth: 400, borderRadius: 4, bgcolor: darkMode ? 'rgba(17,17,24,0.8)' : 'rgba(255,255,255,0.9)', backdropFilter: 'blur(20px)' }}>
              <Box sx={{ textAlign: 'center', mb: 4 }}>
                <Box sx={{ width: 64, height: 64, borderRadius: '50%', bgcolor: 'primary.main', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                  <ChatIcon sx={{ fontSize: 32, color: 'white' }} />
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>AI Agentic</Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>Sign in to access your AI agents</Typography>
              </Box>
              <form onSubmit={handleLogin}>
                <TextField fullWidth placeholder="Email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} margin="normal" variant="outlined" InputProps={{ startAdornment: <EmailIcon sx={{ mr: 1, color: 'text.secondary' }} /> }} sx={{ mb: 2 }} />
                <TextField fullWidth type="password" placeholder="Password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} margin="normal" variant="outlined" InputProps={{ startAdornment: <LockIcon sx={{ mr: 1, color: 'text.secondary' }} /> }} sx={{ mb: 3 }} />
                {loginError && <Alert severity="error" sx={{ mb: 2 }}>{loginError}</Alert>}
                <Button type="submit" fullWidth variant="contained" size="large" sx={{ py: 1.5, background: 'linear-gradient(45deg, #6366f1 30%, #ec4899 90%)' }}>Sign In</Button>
              </form>
            </Paper>
          </Fade>
        </Box>
      </ThemeProvider>
    );
  }

  // Main App
  return (
    <ThemeProvider theme={darkMode ? darkTheme : lightTheme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', minHeight: '100vh' }}>
        <Drawer
          variant="permanent"
          sx={{
            width: sidebarWidth,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: sidebarWidth,
              boxSizing: 'border-box',
              bgcolor: darkMode ? 'rgba(17,17,24,0.8)' : 'rgba(255,255,255,0.8)',
              backdropFilter: 'blur(20px)',
              borderRight: `1px solid ${darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)'}`,
              display: 'flex',
              flexDirection: 'column',
            },
          }}
        >
          <Box sx={{ p: 2, borderBottom: `1px solid ${darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)'}` }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Typography variant="h6" sx={{ fontWeight: 700, background: 'linear-gradient(45deg, #6366f1 30%, #ec4899 90%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                AI Agentic
              </Typography>
              <IconButton onClick={() => setSidebarOpen(!sidebarOpen)}>
                {sidebarOpen ? <ChevronLeftIcon /> : <MenuIcon />}
              </IconButton>
            </Box>
          </Box>

          <Box sx={{ px: 2, py: 2 }}>
            <ListItemButton
              onClick={handleNewChat}
              sx={{
                background: 'linear-gradient(45deg, #6366f1 30%, #ec4899 90%)',
                borderRadius: 2,
                '&:hover': { background: 'linear-gradient(45deg, #4f46e5 30%, #db2777 90%)' },
                color: 'white',
              }}
            >
              <ListItemIcon sx={{ color: 'white', minWidth: 40 }}><ChatIcon /></ListItemIcon>
              <ListItemText primary="New Chat" />
            </ListItemButton>
          </Box>

          <List sx={{ px: 1, flexShrink: 0 }}>
            {navigationItems.map((item) => (
              <ListItem key={item.id} disablePadding>
                <ListItemButton
                  selected={activeView === item.id}
                  onClick={() => setActiveView(item.id)}
                  sx={{
                    borderRadius: 1,
                    mb: 0.5,
                    '&.Mui-selected': {
                      bgcolor: darkMode ? 'rgba(99,102,241,0.2)' : 'rgba(99,102,241,0.1)',
                      '&:hover': { bgcolor: darkMode ? 'rgba(99,102,241,0.3)' : 'rgba(99,102,241,0.2)' },
                    },
                  }}
                >
                  <ListItemIcon sx={{ color: activeView === item.id ? 'primary.main' : 'inherit' }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText primary={item.label} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>

          <Divider sx={{ my: 2, borderColor: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }} />

          <Box sx={{ flexGrow: 1, overflow: 'auto', px: 1 }}>
            <Box sx={{ px: 1, py: 1 }}>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>RECENT CHATS</Typography>
            </Box>
            <List sx={{ pb: 2 }}>
              {conversations.slice(0, 15).map((conv, idx) => {
                const firstLine = conv.user_message?.split('\n')[0] || 'New Conversation';
                const displayText = firstLine.length > 30 ? firstLine.substring(0, 30) + '...' : firstLine;
                return (
                  <ListItem key={idx} disablePadding>
                    <ListItemButton onClick={() => handleSelectConversation(conv)} selected={currentConversation?.id === conv.id} sx={{ borderRadius: 1, mx: 0.5 }}>
                      <ListItemIcon sx={{ minWidth: 36 }}><HistoryIcon fontSize="small" sx={{ color: 'text.secondary' }} /></ListItemIcon>
                      <ListItemText primary={displayText} secondary={new Date(conv.timestamp).toLocaleDateString()} primaryTypographyProps={{ fontSize: '0.9rem', noWrap: true }} secondaryTypographyProps={{ fontSize: '0.75rem' }} />
                    </ListItemButton>
                  </ListItem>
                );
              })}
            </List>
          </Box>

          <Box sx={{ p: 2, borderTop: `1px solid ${darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)'}` }}>
            <ListItemButton onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ borderRadius: 2 }}>
              <Avatar sx={{ width: 40, height: 40, mr: 2, background: 'linear-gradient(45deg, #6366f1 30%, #ec4899 90%)' }}>R</Avatar>
              <Box sx={{ flexGrow: 1 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>Rahman</Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>Pro Plan</Typography>
              </Box>
            </ListItemButton>
          </Box>
        </Drawer>

        <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)} PaperProps={{ sx: { bgcolor: darkMode ? 'rgba(17,17,24,0.9)' : 'rgba(255,255,255,0.9)', backdropFilter: 'blur(10px)', mt: 1 } }}>
          <MenuItem onClick={() => setAnchorEl(null)}><ListItemIcon><PersonIcon fontSize="small" /></ListItemIcon><ListItemText>Profile</ListItemText></MenuItem>
          <MenuItem onClick={() => setAnchorEl(null)}><ListItemIcon><SettingsIcon fontSize="small" /></ListItemIcon><ListItemText>Settings</ListItemText></MenuItem>
          <MenuItem onClick={() => setDarkMode(!darkMode)}>
            <ListItemIcon>{darkMode ? <LightModeIcon fontSize="small" /> : <DarkModeIcon fontSize="small" />}</ListItemIcon>
            <ListItemText>{darkMode ? 'Light Mode' : 'Dark Mode'}</ListItemText>
          </MenuItem>
          <Divider sx={{ borderColor: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }} />
          <MenuItem onClick={handleLogout}><ListItemIcon><LogoutIcon fontSize="small" sx={{ color: '#ef4444' }} /></ListItemIcon><ListItemText sx={{ color: '#ef4444' }}>Logout</ListItemText></MenuItem>
        </Menu>

        {/* Main Content */}
        <Box component="main" sx={{ flexGrow: 1, height: '100vh', overflow: 'auto', bgcolor: darkMode ? 'background.default' : '#f8fafc' }}>
          <Box sx={{ p: 2, borderBottom: `1px solid ${darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)'}` }}>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 2 }}>
              {systemStatus && <Chip label={systemStatus.status?.toUpperCase()} color={systemStatus.status === 'operational' ? 'success' : 'error'} size="small" sx={{ fontWeight: 500 }} />}
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>{systemStatus?.statistics?.total_tasks || 0} tasks</Typography>
            </Box>
          </Box>

          <Box sx={{ height: 'calc(100vh - 80px)', overflow: 'auto' }}>
            {loading ? (
              <Box display="flex" justifyContent="center" alignItems="center" height="100%"><CircularProgress /></Box>
            ) : error ? (
              <Alert severity="error" sx={{ m: 2 }}>{error}</Alert>
            ) : (
              <>
                {activeView === 'chat' && <ChatInterface conversation={currentConversation} onNewMessage={loadConversations} darkMode={darkMode} />}
                {activeView === 'dashboard' && <AgentDashboard systemStatus={systemStatus} />}
                {activeView === 'tasks' && <TaskManager />}
                {activeView === 'ecommerce' && <EcommerceAgent />}
              </>
            )}
          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  );
}

export default App;