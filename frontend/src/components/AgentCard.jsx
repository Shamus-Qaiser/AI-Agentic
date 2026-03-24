import React from 'react';
import {
    Card,
    CardContent,
    CardActions,
    Typography,
    Button,
    Chip,
    Box,
    Avatar,
    Divider,
    Tooltip,
    LinearProgress
} from '@mui/material';
import {
    Psychology as PsychologyIcon,
    Code as CodeIcon,
    Assignment as AssignmentIcon,
    CheckCircle as CheckCircleIcon,
    Error as ErrorIcon
} from '@mui/icons-material';

const AgentCard = ({ agent, onSelect, onChat, isSelected, loading }) => {
    
    
    const getAgentIcon = (agentId) => {
        switch(agentId) {
            case 'research':
                return <PsychologyIcon sx={{ fontSize: 40, color: '#1976d2' }} />;
            case 'coding':
                return <CodeIcon sx={{ fontSize: 40, color: '#dc004e' }} />;
            case 'planner':
                return <AssignmentIcon sx={{ fontSize: 40, color: '#2e7d32' }} />;
            default:
                return <PsychologyIcon sx={{ fontSize: 40, color: '#1976d2' }} />;
        }
    };
    
    const getAgentColor = (agentId) => {
        switch(agentId) {
            case 'research': return 'primary';
            case 'coding': return 'secondary';
            case 'planner': return 'success';
            default: return 'primary';
        }
    };
    
    const getStatusColor = (status) => {
        return status === 'active' ? 'success' : 'error';
    };
    
    return (
        <Card 
            elevation={isSelected ? 8 : 2}
            sx={{ 
                height: '100%', 
                display: 'flex', 
                flexDirection: 'column',
                transition: 'all 0.3s ease',
                border: isSelected ? '2px solid' : 'none',
                borderColor: `${getAgentColor(agent.id)}.main`,
                '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 6
                }
            }}
        >
           
            {loading && (
                <Box sx={{ width: '100%', position: 'absolute', top: 0 }}>
                    <LinearProgress color={getAgentColor(agent.id)} />
                </Box>
            )}
            
            
            <Box sx={{ 
                p: 2, 
                display: 'flex', 
                alignItems: 'center',
                bgcolor: `${getAgentColor(agent.id)}.light`,
                bgcolor: (theme) => theme.palette.mode === 'dark' 
                    ? `${getAgentColor(agent.id)}.dark` 
                    : `${getAgentColor(agent.id)}.light`,
                color: `${getAgentColor(agent.id)}.contrastText`
            }}>
                <Avatar sx={{ 
                    bgcolor: 'white', 
                    color: `${getAgentColor(agent.id)}.main`,
                    width: 56, 
                    height: 56,
                    mr: 2
                }}>
                    {getAgentIcon(agent.id)}
                </Avatar>
                
                <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="h6" component="div" fontWeight="bold">
                        {agent.name}
                    </Typography>
                    
                    <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                        <Chip 
                            size="small"
                            icon={agent.status === 'active' ? <CheckCircleIcon /> : <ErrorIcon />}
                            label={agent.status}
                            color={getStatusColor(agent.status)}
                            variant="outlined"
                        />
                        
                        <Chip 
                            size="small"
                            label={`Tools: ${agent.capabilities?.length || 0}`}
                            variant="outlined"
                        />
                    </Box>
                </Box>
            </Box>
            
            <Divider />
            
            
            <CardContent sx={{ flexGrow: 1 }}>
                <Typography variant="body2" color="text.secondary" paragraph>
                    {agent.description}
                </Typography>
                
                <Typography variant="subtitle2" gutterBottom fontWeight="bold">
                    Capabilities:
                </Typography>
                
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {agent.capabilities?.map((cap, index) => (
                        <Tooltip key={index} title={`Can ${cap}`}>
                            <Chip 
                                label={cap}
                                size="small"
                                variant="outlined"
                                color={getAgentColor(agent.id)}
                                sx={{ 
                                    '&:hover': {
                                        bgcolor: `${getAgentColor(agent.id)}.light`,
                                        cursor: 'pointer'
                                    }
                                }}
                            />
                        </Tooltip>
                    ))}
                </Box>
                
                <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-around' }}>
                    <Box textAlign="center">
                        <Typography variant="h6" color={getAgentColor(agent.id)}>
                            {agent.stats?.tasksCompleted || 0}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            Tasks
                        </Typography>
                    </Box>
                    
                    <Box textAlign="center">
                        <Typography variant="h6" color={getAgentColor(agent.id)}>
                            {agent.stats?.successRate || 0}%
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            Success
                        </Typography>
                    </Box>
                    
                    <Box textAlign="center">
                        <Typography variant="h6" color={getAgentColor(agent.id)}>
                            {agent.stats?.avgResponseTime || 0}s
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            Response
                        </Typography>
                    </Box>
                </Box>
            </CardContent>
            
            <Divider />
            
            <CardActions sx={{ justifyContent: 'space-between', p: 2 }}>
                <Button 
                    size="small" 
                    variant={isSelected ? "contained" : "outlined"}
                    color={getAgentColor(agent.id)}
                    onClick={() => onSelect(agent.id)}
                    disabled={loading}
                >
                    {isSelected ? 'Selected' : 'Select'}
                </Button>
                
                <Button 
                    size="small" 
                    variant="contained"
                    color={getAgentColor(agent.id)}
                    onClick={() => onChat(agent.id)}
                    disabled={loading}
                    startIcon={<PsychologyIcon />}
                >
                    Chat
                </Button>
            </CardActions>
        </Card>
    );
};

export default AgentCard;