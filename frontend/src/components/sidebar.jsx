import React from 'react';
import {
  Box, Drawer, List, ListItem, ListItemButton, ListItemIcon,
  ListItemText, IconButton, Typography, Divider, Tooltip,
  Avatar
} from '@mui/material';
import {
  Chat as ChatIcon,
  History as HistoryIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  ChevronLeft as ChevronLeftIcon,
  Menu as MenuIcon,
  Search as SearchIcon,
  Code as CodeIcon,
  Timeline as TimelineIcon
} from '@mui/icons-material';

const Sidebar = ({ open, onClose, conversations, onSelectConversation, onNewChat }) => {
  const getAgentIcon = (agentId) => {
    switch(agentId) {
      case 'research': return <SearchIcon />;
      case 'coding': return <CodeIcon />;
      case 'planner': return <TimelineIcon />;
      default: return <ChatIcon />;
    }
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString();
    }
  };

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: open ? 280 : 80,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: open ? 280 : 80,
          boxSizing: 'border-box',
          bgcolor: '#1a1f2e',
          borderRight: '1px solid rgba(255,255,255,0.1)',
          overflowX: 'hidden',
          transition: 'width 0.3s',
        },
      }}
    >
      <Box sx={{ 
        p: 2, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        borderBottom: '1px solid rgba(255,255,255,0.1)'
      }}>
        {open && (
          <Typography variant="h6" sx={{ fontWeight: 600, color: 'white' }}>
            AI Agentic
          </Typography>
        )}
        <IconButton onClick={onClose} sx={{ color: 'white' }}>
          {open ? <ChevronLeftIcon /> : <MenuIcon />}
        </IconButton>
      </Box>

      {open && (
        <Box sx={{ p: 2 }}>
          <ListItemButton
            onClick={onNewChat}
            sx={{
              bgcolor: '#10a37f',
              borderRadius: 2,
              '&:hover': { bgcolor: '#0d8c6f' }
            }}
          >
            <ListItemIcon sx={{ color: 'white', minWidth: 40 }}>
              <AddIcon />
            </ListItemIcon>
            <ListItemText primary="New Chat" sx={{ color: 'white' }} />
          </ListItemButton>
        </Box>
      )}

      {open && (
        <>
          <Box sx={{ px: 2, py: 1 }}>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
              RECENT CHATS
            </Typography>
          </Box>

          <List sx={{ px: 1 }}>
            {conversations.map((conv, index) => (
              <ListItem key={index} disablePadding sx={{ mb: 0.5 }}>
                <Tooltip title={!open ? conv.title : ''} placement="right">
                  <ListItemButton
                    onClick={() => onSelectConversation(conv)}
                    sx={{
                      borderRadius: 2,
                      minHeight: 48,
                      justifyContent: open ? 'initial' : 'center',
                      '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' }
                    }}
                  >
                    <ListItemIcon sx={{ 
                      minWidth: 40, 
                      color: 'rgba(255,255,255,0.7)',
                      justifyContent: 'center'
                    }}>
                      {getAgentIcon(conv.agent_id)}
                    </ListItemIcon>
                    
                    {open && (
                      <Box sx={{ flexGrow: 1 }}>
                        <ListItemText 
                          primary={conv.title || 'New Conversation'}
                          primaryTypographyProps={{
                            fontSize: '0.9rem',
                            color: 'white',
                            noWrap: true
                          }}
                          secondary={formatDate(conv.timestamp)}
                          secondaryTypographyProps={{
                            fontSize: '0.75rem',
                            color: 'rgba(255,255,255,0.5)'
                          }}
                        />
                      </Box>
                    )}
                  </ListItemButton>
                </Tooltip>
              </ListItem>
            ))}
          </List>
        </>
      )}
    </Drawer>
  );
};

export default Sidebar;