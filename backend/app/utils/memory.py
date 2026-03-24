from datetime import datetime, timedelta
from app.utils.llm_handler import LLMHandler
class MemoryManager:
    
    def __init__(self, max_memories=50):
        self.memories = []
        self.max_memories = max_memories
        self.llm_handler = LLMHandler()
    
    def add_memory(self, agent_id, event_type, content, importance=1):
        memory = {
            'id': len(self.memories) + 1,
            'agent_id': agent_id,
            'event_type': event_type,
            'content': content,
            'importance': importance,
            'timestamp': datetime.now(),
            'expires_at': datetime.now() + timedelta(hours=24) 
        }
        
        self.memories.append(memory)
        
        if len(self.memories) > self.max_memories:
            self.memories = self.memories[-self.max_memories:]
    
    def get_relevant_memories(self, agent_id, query, limit=5):
        relevant = []
        
        for memory in reversed(self.memories):  
            if memory['agent_id'] == agent_id:
                if query.lower() in memory['content'].lower():
                    relevant.append(memory)
            
            if len(relevant) >= limit:
                break
        
        return relevant
    
    def summarize_memories(self, agent_id):
        agent_memories = [m for m in self.memories if m['agent_id'] == agent_id]
        
        if not agent_memories:
            return "No memories found for this agent."
        
        recent_memories = agent_memories[-10:] 
        
        summary_prompt = f"""
        Summarize these agent memories:
        
        {[m['content'][:100] for m in recent_memories]}
        
        Create a concise summary of what this agent has been doing.
        """
        
        return self.llm_handler.generate_response(
            summary_prompt,
            "You are a memory summarizer AI."
        )
    
    def clear_old_memories(self):
        now = datetime.now()
        self.memories = [
            m for m in self.memories 
            if m['expires_at'] > now
        ]