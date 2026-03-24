import os
import json
from datetime import datetime

class FileHandler:
    
    def __init__(self, base_path="data"):
        self.base_path = base_path
        self.ensure_directory()
    
    def ensure_directory(self):
        os.makedirs(self.base_path, exist_ok=True)
    
    def read_file(self, filename):
        filepath = os.path.join(self.base_path, filename)
        
        if not os.path.exists(filepath):
            return f"File not found: {filename}"
        
        try:
            with open(filepath, 'r', encoding='utf-8') as f:
                return f.read()
        except Exception as e:
            return f"Error reading file: {str(e)}"
    
    def write_file(self, filename, content):
        filepath = os.path.join(self.base_path, filename)
        
        try:
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(content)
            
            return f"File written successfully: {filename}"
        except Exception as e:
            return f"Error writing file: {str(e)}"
    
    def list_files(self):
        try:
            files = os.listdir(self.base_path)
            return files
        except Exception as e:
            return f"Error listing files: {str(e)}"
    
    def save_conversation(self, agent_id, user_input, agent_response):
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"conversation_{agent_id}_{timestamp}.json"
        
        data = {
            "agent_id": agent_id,
            "timestamp": timestamp,
            "user_input": user_input,
            "agent_response": agent_response
        }
        
        return self.write_file(filename, json.dumps(data, indent=2))