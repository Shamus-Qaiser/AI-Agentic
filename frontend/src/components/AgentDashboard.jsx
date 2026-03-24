import React, { useState } from 'react';
import {
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  LinearProgress,
  TextField,
  Alert,
  IconButton,
  Tooltip,
  Divider,
  MenuItem,
  Select,
  FormControl,
  InputLabel
} from '@mui/material';
import {
  Search as SearchIcon,
  Code as CodeIcon,
  Schedule as ScheduleIcon,
  Bolt as BoltIcon,
  AutoAwesome as AutoAwesomeIcon,
  Groups as GroupsIcon,
  ContentCopy as ContentCopyIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { agentAPI } from '../services/api';

const AgentDashboard = ({ systemStatus }) => {
  const [taskInput, setTaskInput] = useState('');
  const [selectedAgent, setSelectedAgent] = useState('auto');
  const [taskResult, setTaskResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [multiAgentLoading, setMultiAgentLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const agents = [
    {
      id: 'research',
      name: 'Research Agent',
      icon: <SearchIcon />,
      color: 'primary',
      description: 'Searches web, analyzes information, generates reports',
      capabilities: ['Web Search', 'Data Analysis', 'Report Generation'],
      example: 'Research latest AI trends and summarize findings'
    },
    {
      id: 'coding',
      name: 'Coding Agent',
      icon: <CodeIcon />,
      color: 'secondary',
      description: 'Writes, debugs, and executes code in multiple languages',
      capabilities: ['Code Generation', 'Debugging', 'Code Execution'],
      example: 'Write a Python script to scrape website data'
    },
    {
      id: 'planner',
      name: 'Planner Agent',
      icon: <ScheduleIcon />,
      color: 'success',
      description: 'Breaks down complex tasks and creates workflows',
      capabilities: ['Task Breakdown', 'Workflow Planning', 'Resource Estimation'],
      example: 'Plan a complete web development project with timeline'
    }
  ];

  const executeTask = async () => {
    if (!taskInput.trim()) {
      setError('Please enter a task');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      
      const response = await agentAPI.executeTask(taskInput, selectedAgent);
      
      if (response.data.success) {
        setTaskResult(response.data);
        setSuccess('Task executed successfully!');
        setTimeout(() => setSuccess(null), 5000);
      } else {
        setError(response.data.error || 'Task execution failed');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Task execution failed');
      console.error('Task error:', err);
    } finally {
      setLoading(false);
    }
  };

  const startMultiAgentWorkflow = async () => {
    if (!taskInput.trim()) {
      setError('Please enter a task for workflow');
      return;
    }

    try {
      setMultiAgentLoading(true);
      setError(null);
      setSuccess(null);
      
      const response = await agentAPI.multiAgentWorkflow(taskInput);
      
      if (response.data.success) {
        setTaskResult(response.data);
        setSuccess('Multi-agent workflow executed successfully!');
        setTimeout(() => setSuccess(null), 5000);
      } else {
        setError(response.data.error || 'Workflow execution failed');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Workflow execution failed');
      console.error('Workflow error:', err);
    } finally {
      setMultiAgentLoading(false);
    }
  };

  const selectExampleTask = (example) => {
    setTaskInput(example);
  };

  const copyResultToClipboard = () => {
    if (taskResult) {
      const textToCopy = taskResult.result || JSON.stringify(taskResult, null, 2);
      navigator.clipboard.writeText(textToCopy);
      setSuccess('Result copied to clipboard!');
      setTimeout(() => setSuccess(null), 3000);
    }
  };

  const displayResult = () => {
    if (!taskResult) return 'No result available';
    
    if (taskResult.results) {
      return taskResult.results.map((r, i) => (
        <Box key={i} sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ color: '#10a37f' }}>
            🤖 {r.agent}
          </Typography>
          <Paper sx={{ p: 2, bgcolor: '#111827', mt: 1 }}>
            <pre style={{ color: '#d1d5db', whiteSpace: 'pre-wrap', margin: 0 }}>
              {typeof r.result === 'string' ? r.result : JSON.stringify(r.result, null, 2)}
            </pre>
          </Paper>
        </Box>
      ));
    }
    
    return (
      <pre style={{ color: '#d1d5db', whiteSpace: 'pre-wrap', margin: 0 }}>
        {taskResult.result || JSON.stringify(taskResult, null, 2)}
      </pre>
    );
  };

  return (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Paper elevation={3} sx={{ p: 3, borderRadius: 2, bgcolor: '#1f2937' }}>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', color: 'white' }}>
            <BoltIcon sx={{ mr: 1, color: '#10a37f' }} />
             Execute New Task
          </Typography>
          
          <Box sx={{ mb: 3 }}>
            <TextField
              fullWidth
              multiline
              rows={3}
              variant="outlined"
              label="Describe your task"
              value={taskInput}
              onChange={(e) => setTaskInput(e.target.value)}
              placeholder="Example: Research latest AI trends and write a Python script to visualize them"
              disabled={loading || multiAgentLoading}
              sx={{ 
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  color: 'white',
                  '& fieldset': { borderColor: 'rgba(255,255,255,0.2)' },
                  '&:hover fieldset': { borderColor: '#10a37f' },
                },
                '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' }
              }}
            />
            
            <Typography variant="body2" color="rgba(255,255,255,0.7)" gutterBottom>
              Quick Examples:
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
              {agents.map(agent => (
                <Chip
                  key={agent.id}
                  label={agent.example}
                  size="small"
                  onClick={() => selectExampleTask(agent.example)}
                  disabled={loading || multiAgentLoading}
                  sx={{ 
                    maxWidth: '100%',
                    bgcolor: 'rgba(255,255,255,0.1)',
                    color: 'white',
                    '&:hover': { bgcolor: '#10a37f' }
                  }}
                />
              ))}
            </Box>
          </Box>

          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <FormControl fullWidth size="small">
                <InputLabel sx={{ color: 'rgba(255,255,255,0.7)' }}>Select Agent</InputLabel>
                <Select
                  value={selectedAgent}
                  label="Select Agent"
                  onChange={(e) => setSelectedAgent(e.target.value)}
                  disabled={loading || multiAgentLoading}
                  sx={{
                    color: 'white',
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.2)' },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#10a37f' },
                  }}
                >
                  <MenuItem value="auto">
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <AutoAwesomeIcon sx={{ mr: 1, fontSize: 'small' }} />
                      Auto Detect (Recommended)
                    </Box>
                  </MenuItem>
                  {agents.map(agent => (
                    <MenuItem key={agent.id} value={agent.id}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {React.cloneElement(agent.icon, { sx: { mr: 1, fontSize: 'small' } })}
                        {agent.name}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                <Button
                  variant="contained"
                  onClick={executeTask}
                  disabled={loading || multiAgentLoading || !taskInput.trim()}
                  startIcon={<BoltIcon />}
                  size="large"
                  sx={{ bgcolor: '#10a37f', '&:hover': { bgcolor: '#0d8c6f' } }}
                >
                  {loading ? 'Processing...' : 'Execute Task'}
                </Button>
                
                <Button
                  variant="outlined"
                  color="secondary"
                  onClick={startMultiAgentWorkflow}
                  disabled={loading || multiAgentLoading || !taskInput.trim()}
                  startIcon={<GroupsIcon />}
                  size="large"
                  sx={{ borderColor: '#3b82f6', color: '#3b82f6' }}
                >
                  {multiAgentLoading ? 'Working...' : 'Multi-Agent Workflow'}
                </Button>
              </Box>
            </Grid>
          </Grid>

          {error && (
            <Alert severity="error" sx={{ mt: 2, bgcolor: '#ef4444', color: 'white' }} onClose={() => setError(null)}>
              {error}
            </Alert>
          )}

          {success && (
            <Alert severity="success" sx={{ mt: 2, bgcolor: '#10a37f', color: 'white' }} onClose={() => setSuccess(null)}>
              {success}
            </Alert>
          )}

          {/* Loading Indicator */}
          {(loading || multiAgentLoading) && (
            <Box sx={{ mt: 2 }}>
              <LinearProgress sx={{ bgcolor: '#10a37f' }} />
              <Typography variant="body2" sx={{ mt: 1, textAlign: 'center', color: 'rgba(255,255,255,0.7)' }}>
                {loading ? 'Agent is thinking and executing your task...' : 'Multiple agents are collaborating on your task...'}
              </Typography>
            </Box>
          )}
        </Paper>
      </Grid>

      {/* Agents Overview */}
      <Grid item xs={12}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', color: 'white' }}>
          🤖 Available Agents
        </Typography>
        <Grid container spacing={3}>
          {agents.map(agent => (
            <Grid item xs={12} md={4} key={agent.id}>
              <Card 
                elevation={2} 
                sx={{ 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column',
                  bgcolor: '#1f2937',
                  transition: 'transform 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 4
                  }
                }}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Box sx={{ 
                      backgroundColor: `${agent.color}.dark`, 
                      p: 1.5, 
                      borderRadius: 1.5,
                      mr: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      {React.cloneElement(agent.icon, { 
                        sx: { color: 'white' } 
                      })}
                    </Box>
                    <Typography variant="h6" fontWeight="medium" sx={{ color: 'white' }}>
                      {agent.name}
                    </Typography>
                  </Box>
                  
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }} paragraph>
                    {agent.description}
                  </Typography>
                  
                  <Divider sx={{ my: 1.5, borderColor: 'rgba(255,255,255,0.1)' }} />
                  
                  <Typography variant="subtitle2" gutterBottom fontWeight="medium" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                    Capabilities:
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {agent.capabilities.map((cap, idx) => (
                      <Chip
                        key={idx}
                        label={cap}
                        size="small"
                        variant="outlined"
                        sx={{ 
                          borderColor: `${agent.color}.dark`,
                          color: 'white'
                        }}
                      />
                    ))}
                  </Box>
                </CardContent>
                
                <CardActions sx={{ justifyContent: 'space-between', px: 2, pb: 2 }}>
                  <Button 
                    size="small" 
                    onClick={() => {
                      setSelectedAgent(agent.id);
                      setTaskInput(agent.example);
                    }}
                    sx={{ color: `${agent.color}.light` }}
                  >
                    Select
                  </Button>
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                    Click to use
                  </Typography>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Grid>

      {taskResult && (
        <Grid item xs={12}>
          <Paper elevation={3} sx={{ p: 3, borderRadius: 2, bgcolor: '#1f2937' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', color: 'white' }}>
                📊 Task Results
              </Typography>
              <Box>
                <Tooltip title="Copy result to clipboard">
                  <IconButton onClick={copyResultToClipboard} size="small" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                    <ContentCopyIcon />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Clear">
                  <IconButton onClick={() => setTaskResult(null)} size="small" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                    <RefreshIcon />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>
            
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <Card variant="outlined" sx={{ bgcolor: '#111827', borderColor: 'rgba(255,255,255,0.1)' }}>
                  <CardContent>
                    <Typography color="rgba(255,255,255,0.7)" gutterBottom variant="subtitle2">
                      Task Information
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'white', mb: 1 }}>
                      <strong>Task ID:</strong> {taskResult.task_id?.substring(0, 8)}...
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'white', mb: 1 }}>
                      <strong>Agent Used:</strong> {taskResult.agent_used || 'Multi-Agent'}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'white', mb: 1 }}>
                      <strong>Status:</strong> 
                      <Chip 
                        label="Completed" 
                        size="small" 
                        color="success" 
                        sx={{ ml: 1, height: 20 }}
                      />
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} md={8}>
                <Card variant="outlined" sx={{ bgcolor: '#111827', borderColor: 'rgba(255,255,255,0.1)' }}>
                  <CardContent>
                    <Typography color="rgba(255,255,255,0.7)" gutterBottom variant="subtitle2">
                      Task Output
                    </Typography>
                    <Paper 
                      variant="outlined" 
                      sx={{ 
                        p: 2, 
                        bgcolor: '#111827',
                        borderColor: 'rgba(255,255,255,0.1)',
                        maxHeight: 500,
                        overflow: 'auto',
                        borderRadius: 1
                      }}
                    >
                      {displayResult()}
                    </Paper>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      )}

      {systemStatus && (
        <Grid item xs={12}>
          <Paper elevation={3} sx={{ p: 3, borderRadius: 2, bgcolor: '#1f2937' }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', color: 'white' }}>
               System Statistics
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={6} md={3}>
                <Card sx={{ textAlign: 'center', p: 2, bgcolor: '#111827' }}>
                  <Typography variant="h4" sx={{ color: '#10a37f' }} fontWeight="bold">
                    {systemStatus.statistics?.total_tasks || 0}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                    Total Tasks
                  </Typography>
                </Card>
              </Grid>
              
              <Grid item xs={6} md={3}>
                <Card sx={{ textAlign: 'center', p: 2, bgcolor: '#111827' }}>
                  <Typography variant="h4" sx={{ color: '#10a37f' }} fontWeight="bold">
                    {systemStatus.statistics?.completed_tasks || 0}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                    Completed Tasks
                  </Typography>
                </Card>
              </Grid>
              
              <Grid item xs={6} md={3}>
                <Card sx={{ textAlign: 'center', p: 2, bgcolor: '#111827' }}>
                  <Typography variant="h4" sx={{ color: '#3b82f6' }} fontWeight="bold">
                    {systemStatus.statistics?.total_conversations || 0}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                    Conversations
                  </Typography>
                </Card>
              </Grid>
              
              <Grid item xs={6} md={3}>
                <Card sx={{ textAlign: 'center', p: 2, bgcolor: '#111827' }}>
                  <Typography variant="h4" sx={{ color: '#f59e0b' }} fontWeight="bold">
                    {systemStatus.agents?.length || 3}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                    Active Agents
                  </Typography>
                </Card>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      )}
    </Grid>
  );
};

export default AgentDashboard;