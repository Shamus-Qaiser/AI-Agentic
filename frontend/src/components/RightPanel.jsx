import React from 'react';
import {
  Box, Drawer, Typography, List, ListItem, ListItemText,
  IconButton, Divider, Chip, Paper
} from '@mui/material';
import {
  Close as CloseIcon,
  History as HistoryIcon,
  Bookmark as BookmarkIcon,
  Search as SearchIcon
} from '@mui/icons-material';

const RightPanel = ({ open, onClose, conversation }) => {
  if (!conversation) return null;

  return (
    <Drawer
      anchor="right"
      variant="persistent"
      open={open}
      sx={{
        width: 320,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: 320,
          boxSizing: 'border-box',
          bgcolor: '#1a1f2e',
          borderLeft: '1px solid rgba(255,255,255,0.1)',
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
        <Typography variant="h6" sx={{ color: 'white', fontWeight: 600 }}>
          Conversation Context
        </Typography>
        <IconButton onClick={onClose} sx={{ color: 'white' }}>
          <CloseIcon />
        </IconButton>
      </Box>

      <Box sx={{ p: 2 }}>
        <Typography variant="subtitle2" sx={{ color: 'rgba(255,255,255,0.7)', mb: 2 }}>
          Chat History
        </Typography>

        <List>
          {conversation.messages?.map((msg, index) => (
            <ListItem 
              key={index} 
              sx={{ 
                flexDirection: 'column', 
                alignItems: 'flex-start',
                p: 1,
                borderRadius: 1,
                '&:hover': { bgcolor: 'rgba(255,255,255,0.05)' }
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                <Chip 
                  label={msg.role === 'user' ? 'You' : 'Agent'}
                  size="small"
                  sx={{ 
                    mr: 1,
                    bgcolor: msg.role === 'user' ? '#10a37f' : '#3b82f6',
                    color: 'white',
                    fontSize: '0.7rem',
                    height: 20
                  }}
                />
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                  {new Date(msg.timestamp).toLocaleTimeString()}
                </Typography>
              </Box>
              <Typography 
                variant="body2" 
                sx={{ 
                  color: 'white', 
                  pl: 1,
                  borderLeft: '2px solid rgba(255,255,255,0.1)'
                }}
              >
                {msg.content.substring(0, 100)}...
              </Typography>
            </ListItem>
          ))}
        </List>

        <Divider sx={{ my: 2, borderColor: 'rgba(255,255,255,0.1)' }} />

        <Paper sx={{ p: 2, bgcolor: 'rgba(255,255,255,0.05)' }}>
          <Typography variant="subtitle2" sx={{ color: 'white', mb: 1 }}>
            Context Summary
          </Typography>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
            {conversation.summary || 'No summary available'}
          </Typography>
        </Paper>
      </Box>
    </Drawer>
  );
};

export default RightPanel;