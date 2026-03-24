import React, { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TablePagination,
    Chip,
    IconButton,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Alert,
    CircularProgress,
    Tooltip,
    Card,
    CardContent,
    Grid,
    LinearProgress
} from '@mui/material';
import {
    Refresh as RefreshIcon,
    Visibility as VisibilityIcon,
    Delete as DeleteIcon,
    PlayArrow as PlayArrowIcon,
    CheckCircle as CheckCircleIcon,
    Error as ErrorIcon,
    Pending as PendingIcon,
    Schedule as ScheduleIcon
} from '@mui/icons-material';
import { agentAPI } from '../services/api';

const TaskManager = () => {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalTasks, setTotalTasks] = useState(0);
    const [selectedTask, setSelectedTask] = useState(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [createDialogOpen, setCreateDialogOpen] = useState(false);
    const [newTask, setNewTask] = useState({
        description: '',
        agent_type: 'auto',
        priority: 'medium'
    });
    const [creating, setCreating] = useState(false);
    const [stats, setStats] = useState({
        total: 0,
        completed: 0,
        pending: 0,
        failed: 0
    });

    // Tasks load
    const loadTasks = async () => {
        try {
            setLoading(true);
            const response = await agentAPI.getTasks(rowsPerPage, page * rowsPerPage);
            
            if (response.data.success) {
                setTasks(response.data.tasks);
                setTotalTasks(response.data.total);
                
                // Stats calculate 
                const newStats = {
                    total: response.data.total,
                    completed: response.data.tasks.filter(t => t.status === 'completed').length,
                    pending: response.data.tasks.filter(t => t.status === 'pending' || t.status === 'processing').length,
                    failed: response.data.tasks.filter(t => t.status === 'failed').length
                };
                setStats(newStats);
            }
        } catch (err) {
            setError('Failed to load tasks');
            console.error('Error loading tasks:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadTasks();
    }, [page, rowsPerPage]);

    // New task create 
    const createTask = async () => {
        if (!newTask.description.trim()) {
            setError('Task description is required');
            return;
        }

        try {
            setCreating(true);
            setError(null);
            
            const response = await agentAPI.executeTask(
                newTask.description,
                newTask.agent_type
            );
            
            if (response.data.success) {
                setCreateDialogOpen(false);
                setNewTask({
                    description: '',
                    agent_type: 'auto',
                    priority: 'medium'
                });
                loadTasks(); 
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to create task');
        } finally {
            setCreating(false);
        }
    };

    // Task details 
    const viewTaskDetails = (task) => {
        setSelectedTask(task);
        setDialogOpen(true);
    };

    // Task delete
    const deleteTask = async (taskId) => {
        if (window.confirm('Are you sure you want to delete this task?')) {
           
            console.log('Delete task:', taskId);
            loadTasks();
        }
    };

    // Status chip color
    const getStatusColor = (status) => {
        switch(status) {
            case 'completed': return 'success';
            case 'pending': return 'warning';
            case 'processing': return 'info';
            case 'failed': return 'error';
            default: return 'default';
        }
    };

    // Status icon
    const getStatusIcon = (status) => {
        switch(status) {
            case 'completed': return <CheckCircleIcon fontSize="small" />;
            case 'failed': return <ErrorIcon fontSize="small" />;
            case 'pending':
            case 'processing': return <PendingIcon fontSize="small" />;
            default: return <ScheduleIcon fontSize="small" />;
        }
    };

    // Pagination handlers
    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    // Time format
    const formatTime = (timestamp) => {
        if (!timestamp) return 'N/A';
        return new Date(timestamp).toLocaleString();
    };

    return (
        <Box>
          
            <Grid container spacing={3} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={6} md={3}>
                    <Card>
                        <CardContent sx={{ textAlign: 'center' }}>
                            <Typography variant="h4" color="primary" fontWeight="bold">
                                {stats.total}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Total Tasks
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                
                <Grid item xs={12} sm={6} md={3}>
                    <Card>
                        <CardContent sx={{ textAlign: 'center' }}>
                            <Typography variant="h4" color="success.main" fontWeight="bold">
                                {stats.completed}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Completed
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                
                <Grid item xs={12} sm={6} md={3}>
                    <Card>
                        <CardContent sx={{ textAlign: 'center' }}>
                            <Typography variant="h4" color="warning.main" fontWeight="bold">
                                {stats.pending}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Pending
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                
                <Grid item xs={12} sm={6} md={3}>
                    <Card>
                        <CardContent sx={{ textAlign: 'center' }}>
                            <Typography variant="h4" color="error.main" fontWeight="bold">
                                {stats.failed}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Failed
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            
            <Paper sx={{ p: 2, mb: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="h6">
                        Task Management
                    </Typography>
                    
                    <Box>
                        <Button
                            variant="contained"
                            startIcon={<PlayArrowIcon />}
                            onClick={() => setCreateDialogOpen(true)}
                            sx={{ mr: 1 }}
                        >
                            New Task
                        </Button>
                        
                        <Tooltip title="Refresh">
                            <IconButton onClick={loadTasks} disabled={loading}>
                                <RefreshIcon />
                            </IconButton>
                        </Tooltip>
                    </Box>
                </Box>
            </Paper>

           
            {error && (
                <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
                    {error}
                </Alert>
            )}

            
            <Paper>
                {loading && <LinearProgress />}
                
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Task ID</TableCell>
                                <TableCell>Description</TableCell>
                                <TableCell>Agent</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell>Created</TableCell>
                                <TableCell>Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        
                        <TableBody>
                            {tasks.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                                        <Typography color="text.secondary">
                                            No tasks found. Create a new task to get started.
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                tasks.map((task) => (
                                    <TableRow key={task.task_id}>
                                        <TableCell>
                                            <Typography variant="caption" fontFamily="monospace">
                                                {task.task_id?.substring(0, 8)}...
                                            </Typography>
                                        </TableCell>
                                        
                                        <TableCell>
                                            <Tooltip title={task.description}>
                                                <Typography variant="body2" noWrap sx={{ maxWidth: 300 }}>
                                                    {task.description}
                                                </Typography>
                                            </Tooltip>
                                        </TableCell>
                                        
                                        <TableCell>
                                            <Chip 
                                                label={task.agent_type || 'auto'}
                                                size="small"
                                                color="primary"
                                                variant="outlined"
                                            />
                                        </TableCell>
                                        
                                        <TableCell>
                                            <Chip 
                                                icon={getStatusIcon(task.status)}
                                                label={task.status}
                                                size="small"
                                                color={getStatusColor(task.status)}
                                            />
                                        </TableCell>
                                        
                                        <TableCell>
                                            <Typography variant="caption">
                                                {formatTime(task.created_at)}
                                            </Typography>
                                        </TableCell>
                                        
                                        <TableCell>
                                            <Tooltip title="View Details">
                                                <IconButton 
                                                    size="small" 
                                                    onClick={() => viewTaskDetails(task)}
                                                >
                                                    <VisibilityIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                            
                                            <Tooltip title="Delete">
                                                <IconButton 
                                                    size="small" 
                                                    onClick={() => deleteTask(task.task_id)}
                                                    color="error"
                                                >
                                                    <DeleteIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
                
                <TablePagination
                    rowsPerPageOptions={[5, 10, 25]}
                    component="div"
                    count={totalTasks}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                />
            </Paper>

            
            <Dialog 
                open={dialogOpen} 
                onClose={() => setDialogOpen(false)}
                maxWidth="md"
                fullWidth
            >
                <DialogTitle>
                    Task Details
                    <IconButton
                        onClick={() => setDialogOpen(false)}
                        sx={{ position: 'absolute', right: 8, top: 8 }}
                    >
                        <DeleteIcon />
                    </IconButton>
                </DialogTitle>
                
                <DialogContent dividers>
                    {selectedTask && (
                        <Box>
                            <Typography variant="subtitle2" gutterBottom>
                                Task ID:
                            </Typography>
                            <Typography variant="body2" paragraph fontFamily="monospace">
                                {selectedTask.task_id}
                            </Typography>
                            
                            <Typography variant="subtitle2" gutterBottom>
                                Description:
                            </Typography>
                            <Typography variant="body2" paragraph>
                                {selectedTask.description}
                            </Typography>
                            
                            <Typography variant="subtitle2" gutterBottom>
                                Status:
                            </Typography>
                            <Box sx={{ mb: 2 }}>
                                <Chip 
                                    icon={getStatusIcon(selectedTask.status)}
                                    label={selectedTask.status}
                                    color={getStatusColor(selectedTask.status)}
                                />
                            </Box>
                            
                            <Typography variant="subtitle2" gutterBottom>
                                Result:
                            </Typography>
                            <Paper 
                                variant="outlined" 
                                sx={{ 
                                    p: 2, 
                                    bgcolor: 'grey.50',
                                    maxHeight: 300,
                                    overflow: 'auto'
                                }}
                            >
                                <Typography 
                                    variant="body2" 
                                    component="pre"
                                    sx={{ 
                                        whiteSpace: 'pre-wrap',
                                        wordBreak: 'break-word',
                                        fontFamily: 'monospace',
                                        fontSize: '0.75rem',
                                        margin: 0
                                    }}
                                >
                                    {JSON.stringify(selectedTask.result, null, 2)}
                                </Typography>
                            </Paper>
                            
                            <Grid container spacing={2} sx={{ mt: 1 }}>
                                <Grid item xs={6}>
                                    <Typography variant="subtitle2" gutterBottom>
                                        Created:
                                    </Typography>
                                    <Typography variant="caption">
                                        {formatTime(selectedTask.created_at)}
                                    </Typography>
                                </Grid>
                                
                                <Grid item xs={6}>
                                    <Typography variant="subtitle2" gutterBottom>
                                        Completed:
                                    </Typography>
                                    <Typography variant="caption">
                                        {formatTime(selectedTask.completed_at)}
                                    </Typography>
                                </Grid>
                            </Grid>
                        </Box>
                    )}
                </DialogContent>
                
                <DialogActions>
                    <Button onClick={() => setDialogOpen(false)}>
                        Close
                    </Button>
                </DialogActions>
            </Dialog>

            
            <Dialog 
                open={createDialogOpen} 
                onClose={() => setCreateDialogOpen(false)}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>Create New Task</DialogTitle>
                
                <DialogContent>
                    <Box sx={{ mt: 2 }}>
                        <TextField
                            fullWidth
                            multiline
                            rows={4}
                            label="Task Description"
                            value={newTask.description}
                            onChange={(e) => setNewTask({...newTask, description: e.target.value})}
                            disabled={creating}
                            sx={{ mb: 2 }}
                        />
                        
                        <FormControl fullWidth sx={{ mb: 2 }}>
                            <InputLabel>Agent Type</InputLabel>
                            <Select
                                value={newTask.agent_type}
                                label="Agent Type"
                                onChange={(e) => setNewTask({...newTask, agent_type: e.target.value})}
                                disabled={creating}
                            >
                                <MenuItem value="auto">Auto Detect</MenuItem>
                                <MenuItem value="research">Research Agent</MenuItem>
                                <MenuItem value="coding">Coding Agent</MenuItem>
                                <MenuItem value="planner">Planner Agent</MenuItem>
                            </Select>
                        </FormControl>
                        
                        <FormControl fullWidth>
                            <InputLabel>Priority</InputLabel>
                            <Select
                                value={newTask.priority}
                                label="Priority"
                                onChange={(e) => setNewTask({...newTask, priority: e.target.value})}
                                disabled={creating}
                            >
                                <MenuItem value="low">Low</MenuItem>
                                <MenuItem value="medium">Medium</MenuItem>
                                <MenuItem value="high">High</MenuItem>
                            </Select>
                        </FormControl>
                    </Box>
                </DialogContent>
                
                <DialogActions>
                    <Button onClick={() => setCreateDialogOpen(false)} disabled={creating}>
                        Cancel
                    </Button>
                    <Button 
                        onClick={createTask} 
                        variant="contained"
                        disabled={creating || !newTask.description.trim()}
                    >
                        {creating ? <CircularProgress size={24} /> : 'Create Task'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default TaskManager;