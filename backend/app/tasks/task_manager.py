from celery import Celery
from datetime import datetime
import json
import uuid

# Initialize Celery
celery_app = Celery('healthcare_agents',
                    broker='redis://localhost:6379/0',
                    backend='redis://localhost:6379/0')

class TaskManager:
    """
    Manages background tasks for agents
    """
    
    def __init__(self):
        self.tasks = {}
    
    def create_task(self, agent_type, task_description, priority='medium'):
        """Create a new background task"""
        task_id = str(uuid.uuid4())
        
        task_info = {
            'id': task_id,
            'agent_type': agent_type,
            'description': task_description,
            'priority': priority,
            'status': 'queued',
            'created_at': datetime.now().isoformat(),
            'started_at': None,
            'completed_at': None,
            'result': None,
            'error': None
        }
        
        self.tasks[task_id] = task_info
        
        # Queue the task
        self._queue_task(task_id)
        
        return task_id
    
    def _queue_task(self, task_id):
        """Queue task for background processing"""
        task_info = self.tasks[task_id]
        
        if task_info['agent_type'] == 'research':
            self.process_research_task.delay(task_id, task_info['description'])
        elif task_info['agent_type'] == 'coding':
            self.process_coding_task.delay(task_id, task_info['description'])
        elif task_info['agent_type'] == 'planner':
            self.process_planner_task.delay(task_id, task_info['description'])
    
    @celery_app.task
    def process_research_task(self, task_id, description):
        """Process research task in background"""
        from app.agents.research_agent import ResearchAgent
        
        agent = ResearchAgent()
        result = agent.process_task(description)
        
        # Update task status (would need to access shared state)
        return {'task_id': task_id, 'result': result}
    
    @celery_app.task
    def process_coding_task(self, task_id, description):
        """Process coding task in background"""
        from app.agents.coding_agent import CodingAgent
        
        agent = CodingAgent()
        result = agent.process_task(description)
        
        return {'task_id': task_id, 'result': result}
    
    @celery_app.task
    def process_planner_task(self, task_id, description):
        """Process planner task in background"""
        from app.agents.planner_agent import PlannerAgent
        
        agent = PlannerAgent()
        result = agent.process_task(description)
        
        return {'task_id': task_id, 'result': result}
    
    def get_task_status(self, task_id):
        """Get status of a task"""
        return self.tasks.get(task_id, {'status': 'not_found'})
    
    def cancel_task(self, task_id):
        """Cancel a queued task"""
        if task_id in self.tasks:
            self.tasks[task_id]['status'] = 'cancelled'
            return True
        return False