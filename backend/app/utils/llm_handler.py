import os
import traceback
from langchain.chat_models import ChatOpenAI
from langchain.schema import HumanMessage, SystemMessage
from ..config import config

class LLMHandler:
    
    def __init__(self):
        self.api_key = os.getenv("GROQ_API_KEY") or config.OPENROUTER_API_KEY 
        
        if not self.api_key:
            raise ValueError("GROQ_API_KEY not found in environment variables")
        
        # Groq models
        self.working_models = {
            "default": "llama-3.3-70b-versatile",  
            "research": "llama-3.1-8b-instant",                         
            "coding": "llama-3-70b-8192",   
            "planning": "llama-3.3-70b-versatile",               
            "fast": "gemma2-9b-it",                  
            "fallback1": "llama-3.1-8b-instant",                  
            "fallback2": "gemma2-9b-it"         
        }
        
        self.current_model = self.working_models["default"]
        
        self.llm = ChatOpenAI(
            model=self.current_model,
            temperature=0.7,
            openai_api_key=self.api_key,
            openai_api_base="https://api.groq.com/openai/v1",
            request_timeout=30
        )
        
        print("=" * 60)
        print(" LLMHandler initialized with GROQ CLOUD")
        print(f"Default Model: {self.current_model}")
        print("=" * 60)
    
    def switch_model(self, model_key="default"):
        """Switch to a different model"""
        if model_key in self.working_models:
            self.current_model = self.working_models[model_key]
        else:
            self.current_model = self.working_models["default"]
            
        self.llm = ChatOpenAI(
            model=self.current_model,
            temperature=0.7,
            openai_api_key=self.api_key,
            openai_api_base="https://api.groq.com/openai/v1",
            request_timeout=30
        )
        print(f" Switched to model: {self.current_model}")
        return self.current_model
    
    def generate_response(self, prompt, system_message=None, retry_count=0):
        """Generate response in simple English, no JSON"""
        
        if retry_count >= len(self.working_models):
            return " Error: All models failed. Please check Groq status."
        
        try:
            
            enhanced_prompt = f"""
            {prompt}
            
            IMPORTANT INSTRUCTIONS:
            - Respond in simple, clear English
            - Use bullet points with emojis for better readability
            - DO NOT use JSON format
            - DO NOT use complex technical jargon
            - Explain like you're talking to a beginner
            - Keep paragraphs short (2-3 sentences max)
            - Use examples where helpful
            """
            
            messages = []
            if system_message:
                system_msg = system_message + " Remember: Respond in simple English with emojis, no JSON format."
                messages.append(SystemMessage(content=system_msg))
            messages.append(HumanMessage(content=enhanced_prompt))
            
            print(f" Attempt {retry_count + 1} with model: {self.current_model}")
            response = self.llm(messages)
            print(f" Success with model: {self.current_model}")
            
            return response.content
            
        except Exception as e:
            error_msg = str(e)
            print(f" Error with model {self.current_model}: {error_msg[:150]}")
            
            # Switch to next model
            models_list = list(self.working_models.keys())
            current_index = 0
            try:
                current_index = models_list.index(next(
                    key for key, value in self.working_models.items() 
                    if value == self.current_model
                ))
            except StopIteration:
                current_index = 0
                
            next_index = (current_index + 1) % len(models_list)
            next_key = models_list[next_index]
            self.switch_model(next_key)
            
            return self.generate_response(prompt, system_message, retry_count + 1)
    
    def generate_plan(self, task):
        """Generate plan in simple English"""
        plan_prompt = f"""
        Task: {task}
        
        Create a step-by-step plan in simple English:
        - Use bullet points with emojis
        - Break down into clear steps
        - Add time estimates for each step
        - Mention what resources are needed
        
        Make it easy to understand for a non-technical person.
        """
        return self.generate_response(plan_prompt, "You are a helpful planning assistant.")
    
    def analyze_task(self, task):
        """Analyze task and return simple text, not JSON"""
        analysis_prompt = f"""
        Analyze this task and tell me:
        1. What type of task is this? (research, coding, planning, or general)
        2. Which agent would be best for this task?
        3. What tools might be needed?
        4. How complex is this task? (low/medium/high)
        
        Task: {task}
        
        Respond in simple English with emojis. No JSON format.
        """
        response = self.generate_response(analysis_prompt, "You are a helpful AI assistant.")
        return response 

# Test code
if __name__ == "__main__":
    print("🔍 Testing LLMHandler with Groq...")
    try:
        handler = LLMHandler()
        print("\n Sending test message...")
        test_response = handler.generate_response("Say hello in 5 words")
        print(f"\n Test response: {test_response}")
    except Exception as e:
        print(f" Test failed: {e}")
        traceback.print_exc()