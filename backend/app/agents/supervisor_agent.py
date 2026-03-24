from .base_agent import BaseAgent
from .research_agent import ResearchAgent
from .coding_agent import CodingAgent
from .planner_agent import PlannerAgent
import json
import time
from datetime import datetime

class SupervisorAgent(BaseAgent):
    
    
    def __init__(self):
        super().__init__(agent_name="Supervisor Agent")
        
        self.research_agent = ResearchAgent()
        self.coding_agent = CodingAgent()
        self.planner_agent = PlannerAgent()
        
        self.active_tasks = {}
        self.task_queue = []
        
        print(f" {self.agent_name} initialized - orchestrating all healthcare agents")
    
    def process_task(self, task):
        """Process task by delegating to appropriate agent"""
        
        # First, analyze the task
        task_analysis = self.analyze_task(task)
        
        # Decide which agent(s) to use
        primary_agent = task_analysis.get('primary_agent', 'research')
        requires_multiple = task_analysis.get('requires_multiple', False)
        
        if requires_multiple:
            return self.orchestrate_multi_agent(task, task_analysis)
        else:
            return self.delegate_to_agent(primary_agent, task)
    
    def analyze_task(self, task):
        """Analyze task to determine best approach"""
        prompt = f"""
        Analyze this healthcare task and determine:
        
        TASK: {task}
        
        1. Which primary agent should handle this? (research/coding/planner)
        2. Does it require multiple agents? (true/false)
        3. How complex is it? (1-10)
        4. Estimated time to complete (minutes)
        5. Should we ask user for clarification? (true/false)
        
        Return JSON only.
        """
        
        response = self.think(prompt)
        try:
            return json.loads(response)
        except:
            return {
                "primary_agent": "research",
                "requires_multiple": False,
                "complexity": 5,
                "estimated_time": 10,
                "needs_clarification": False
            }
    
    def delegate_to_agent(self, agent_type, task):
        """Delegate task to single agent"""
        
        agent_map = {
            'research': self.research_agent,
            'coding': self.coding_agent,
            'planner': self.planner_agent
        }
        
        agent = agent_map.get(agent_type, self.research_agent)
        
        # Add to task queue for background processing
        task_id = str(uuid.uuid4())[:8]
        self.active_tasks[task_id] = {
            'agent': agent_type,
            'task': task,
            'status': 'processing',
            'started_at': datetime.now().isoformat()
        }
        
        # Process in background (in real implementation, use Celery)
        result = agent.process_task(task)
        
        self.active_tasks[task_id]['status'] = 'completed'
        self.active_tasks[task_id]['result'] = result
        self.active_tasks[task_id]['completed_at'] = datetime.now().isoformat()
        
        return {
            'task_id': task_id,
            'agent_used': agent_type,
            'result': result,
            'status': 'completed'
        }
    
    def orchestrate_multi_agent(self, task, analysis):
        """Orchestrate multiple agents for complex tasks"""
        
        # Step 1: Planner creates workflow
        workflow = self.planner_agent.create_workflow_plan(task)
        
        # Step 2: Execute each step with appropriate agent
        results = []
        for step in workflow.get('steps', []):
            step_agent = step.get('agent', 'research')
            step_task = step.get('description', '')
            
            if step_agent == 'research':
                result = self.research_agent.process_task(step_task)
            elif step_agent == 'coding':
                result = self.coding_agent.process_task(step_task)
            else:
                result = self.planner_agent.process_task(step_task)
            
            results.append({
                'step': step,
                'agent': step_agent,
                'result': result
            })
        
        # Step 3: Synthesize results
        synthesis = self.synthesize_results(results, task)
        
        return {
            'workflow': workflow,
            'steps_results': results,
            'synthesis': synthesis,
            'status': 'completed'
        }
    
    def synthesize_results(self, results, original_task):
        """Synthesize results from multiple agents"""
        prompt = f"""
        Synthesize these results from multiple agents:
        
        Original Task: {original_task}
        
        Results:
        {json.dumps(results, indent=2)}
        
        Provide a comprehensive synthesis that combines all findings,
        highlights key insights, and gives actionable recommendations.
        """
        
        return self.think(prompt)
    
    def check_task_status(self, task_id):
        """Check status of background task"""
        if task_id in self.active_tasks:
            return self.active_tasks[task_id]
        return {'status': 'not_found'}
    
    def proactive_suggestion(self, user_context):
        """Proactively suggest tasks based on user context"""
        prompt = f"""
        Based on user's conversation history and healthcare context:
        {user_context}
        
        Suggest 2-3 proactive healthcare tasks the user might want to perform:
        1. Research tasks
        2. Technology tasks
        3. Planning tasks
        
        Make suggestions specific and actionable.
        """
        
        return self.think(prompt)