from datetime import datetime
from . import db

class Conversation(db.Model):    
    id = db.Column(db.Integer, primary_key=True)
    agent_id = db.Column(db.String(50), nullable=False)
    user_message = db.Column(db.Text, nullable=False)
    agent_response = db.Column(db.Text, nullable=False)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
    
        return {
            'id': self.id,
            'agent_id': self.agent_id,
            'user_message': self.user_message,
            'agent_response': self.agent_response,
            'timestamp': self.timestamp.isoformat()
        }

class Task(db.Model):
    
    id = db.Column(db.Integer, primary_key=True)
    task_id = db.Column(db.String(36), unique=True, nullable=False)
    description = db.Column(db.Text, nullable=False)
    agent_type = db.Column(db.String(50), nullable=False)
    status = db.Column(db.String(20), default='pending')  
    result = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    completed_at = db.Column(db.DateTime)
    
    def to_dict(self):
        return {
            'task_id': self.task_id,
            'description': self.description,
            'agent_type': self.agent_type,
            'status': self.status,
            'result': self.result[:500] + '...' if self.result and len(self.result) > 500 else self.result,
            'created_at': self.created_at.isoformat(),
            'completed_at': self.completed_at.isoformat() if self.completed_at else None
        }