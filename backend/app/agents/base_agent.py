from abc import ABC, abstractmethod
from app.utils.llm_handler import LLMHandler
from app.utils.memory import MemoryManager
import uuid
import json
from datetime import datetime
import os
import requests
import base64

class BaseAgent(ABC):
    
    def __init__(self, agent_id=None, agent_name="Generic Healthcare Agent"):
        self.agent_id = agent_id or str(uuid.uuid4())[:8]
        self.agent_name = agent_name
        self.llm_handler = LLMHandler()
        self.memory_manager = MemoryManager()
        self.tools = {}
        
        # Healthcare domains for task classification
        self.healthcare_domains = {
            'clinical': ['hospitals', 'clinics', 'patient care', 'clinical', 'doctor', 'nurse', 'treatment', 'therapy'],
            'research': ['clinical trials', 'drug development', 'medical studies', 'research', 'study', 'investigation'],
            'regulatory': ['FDA', 'HIPAA', 'GDPR', 'compliance', 'regulation', 'guidelines', 'policy'],
            'pharma': ['drugs', 'pharmaceuticals', 'therapeutics', 'medication', 'medicine', 'prescription'],
            'biotech': ['biotechnology', 'genomics', 'medical devices', 'diagnostics', 'lab equipment'],
            'insurance': ['health insurance', 'claims', 'reimbursement', 'coverage', 'payer'],
            'digital_health': ['telemedicine', 'health apps', 'wearables', 'EHR', 'electronic health', 'healthcare it'],
            'public_health': ['epidemiology', 'vaccination', 'health policy', 'outbreak', 'pandemic']
        }
        
        # Non-healthcare keywords to reject
        self.non_healthcare_keywords = [
            'cricket', 'football', 'soccer', 'tennis', 'sports', 'game', 'movie', 'film', 
            'actor', 'actress', 'celebrity', 'politics', 'election', 'government', 'news',
            'weather', 'travel', 'tourism', 'food', 'recipe', 'cooking', 'music', 'song',
            'artist', 'dance', 'fashion', 'clothing', 'shopping', 'car', 'vehicle', 'automobile'
        ]
    
    def register_tool(self, tool_name, tool_function):
        self.tools[tool_name] = tool_function
        print(f"Tool registered: {tool_name} for {self.agent_name}")
    
    def use_tool(self, tool_name, *args, **kwargs):
        if tool_name not in self.tools:
            return f"Tool '{tool_name}' not available for {self.agent_name}"
        
        try:
            result = self.tools[tool_name](*args, **kwargs)
            
            self.memory_manager.add_memory(
                self.agent_id,
                "tool_usage",
                f"Used {tool_name} with args: {args}. Result: {str(result)[:100]}...",
                importance=1
            )
            
            return result
        except Exception as e:
            return f"Error using tool {tool_name}: {str(e)}"
    
    @abstractmethod
    def process_task(self, task):
        pass
    
    def is_healthcare_related(self, task):
        """Check if task is healthcare-related"""
        task_lower = task.lower()
        
        # Check if any healthcare domain keyword matches
        for domain, keywords in self.healthcare_domains.items():
            if any(keyword in task_lower for keyword in keywords):
                return True
        
        # Check if it's clearly non-healthcare
        if any(keyword in task_lower for keyword in self.non_healthcare_keywords):
            return False
        
        # Default to allowing (most things could be healthcare-adjacent)
        return True
    
    def handle_off_topic(self, task):
        """Handle off-topic queries professionally"""
        return f"""
⚕️ **Healthcare Agent Notice**

I'm a healthcare-specialized agent designed to assist with:
• Clinical research and trials
• Medical literature reviews
• Drug information and analysis
• Healthcare market research
• Regulatory compliance (FDA, HIPAA, GDPR)
• Healthcare technology (EHR, telemedicine)
• Strategic healthcare planning
• Clinical operations and management

Your question about "{task[:100]}..." appears to be outside my domain of expertise.

Please ask me a healthcare-related question, and I'll be happy to help!

**Example healthcare questions:**
• "Analyze recent clinical trials for diabetes treatment"
• "What are the latest trends in telemedicine?"
• "Compare different EHR systems for hospitals"
• "Create a strategic plan for a new healthcare clinic"
• "Explain HIPAA compliance requirements"
• "Research market trends for digital health apps"
"""
    
    def detect_healthcare_domain(self, task):
        """Detect which healthcare domain the task belongs to"""
        task_lower = task.lower()
        for domain, keywords in self.healthcare_domains.items():
            if any(keyword in task_lower for keyword in keywords):
                return domain
        return 'general_healthcare'
    
    def ensure_compliance(self, response, domain='general'):
        """Add compliance notice for healthcare responses"""
        compliance_notice = """
        
⚕️ **COMPLIANCE NOTICE**
This information is for educational and enterprise planning purposes only.
For specific medical advice, consult qualified healthcare professionals.
All recommendations should be verified against current clinical guidelines and local regulations.
"""
        
        if 'clinical' in domain or 'patient' in domain:
            response += "\n\n**Clinical Decision Support** – Always validate with current medical literature and institutional protocols."
        
        return response
    
    def process_file(self, filepath, filename, file_type, file_content):
        """Process uploaded file with healthcare context"""
        prompt = f"""
        I've uploaded a file for healthcare analysis:
        - Filename: {filename}
        - File type: {file_type}
        
        File content preview:
        {file_content[:1000]}...
        
        Please analyze this file and provide:
        1. File type and general description
        2. Key content summary
        3. Healthcare relevance (if any)
        4. Any important details for enterprise use
        
        Provide a concise, professional summary.
        """
        
        response = self.think(prompt, domain='general_healthcare')
        
        self.memory_manager.add_memory(
            self.agent_id,
            "file_upload",
            f"Processed healthcare file: {filename}",
            importance=2
        )
        
        return response
    
    def generate_health_image(self, prompt, model="flux"):
        """
        Generate health-related image using Hugging Face
        
        Args:
            prompt: Text description of the image
            model: Model type (flux or stable-diffusion)
        
        Returns:
            Dictionary with success status, image data, or error
        """
        try:
            api_key = os.getenv('HUGGINGFACE_API_KEY')
            if not api_key:
                return {"success": False, "error": "HUGGINGFACE_API_KEY not found in .env"}
            
            # Choose model based on parameter
            if model == "flux":
                api_url = "https://api-inference.huggingface.co/models/black-forest-labs/FLUX.1-dev"
            else:
                api_url = "https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell"
            
            headers = {"Authorization": f"Bearer {api_key}"}
            
            print(f" Generating image for: {prompt[:50]}...")
            
            response = requests.post(
                api_url,
                headers=headers,
                json={"inputs": prompt},
                timeout=60
            )
            
            if response.status_code == 200:
                # Convert to base64 for frontend
                img_base64 = base64.b64encode(response.content).decode('utf-8')
                
                # Save to file
                os.makedirs("uploads", exist_ok=True)
                filename = f"health_image_{self.get_timestamp()}.png"
                filepath = os.path.join("uploads", filename)
                with open(filepath, "wb") as f:
                    f.write(response.content)
                
                return {
                    "success": True,
                    "image": f"data:image/png;base64,{img_base64}",
                    "filename": filename,
                    "prompt": prompt
                }
            else:
                return {
                    "success": False,
                    "error": f"API Error: {response.status_code}",
                    "details": response.text
                }
                
        except Exception as e:
            print(f"Image generation error: {e}")
            return {"success": False, "error": str(e)}
    
    def think(self, prompt, domain='general', enforce_domain=True):
        """Generate response with healthcare enterprise context and domain enforcement"""
        
        # Domain enforcement message
        domain_enforcement = ""
        if enforce_domain:
            domain_enforcement = f"""
 **IMPORTANT BOUNDARY**:
You are a specialized healthcare {self.agent_name}. 
You MUST ONLY answer questions related to healthcare, medicine, clinical research, 
healthcare technology, or healthcare strategy.

If the user asks about topics outside healthcare (sports, entertainment, politics, etc.),
you MUST politely decline and redirect them to healthcare topics.

Example response for off-topic questions:
"I'm a healthcare-specialized agent and can only assist with healthcare-related queries. 
Please ask me about medical topics, healthcare technology, or clinical research."
"""
        
        healthcare_context = f"""
You are an expert healthcare {self.agent_name} operating at enterprise level.

Healthcare Domain: {domain}
Standards: HIPAA, GDPR, FDA guidelines, international best practices
Audience: Healthcare executives, clinicians, researchers, administrators
Level: Enterprise / International

{domain_enforcement}

Provide responses that are:
1. Evidence-based (cite sources where possible)
2. Compliant with healthcare regulations
3. Suitable for enterprise decision-making
4. Practical and actionable
5. Include risk considerations and strategic insights
"""
        
        full_prompt = f"{healthcare_context}\n\nUser Query: {prompt}"
        response = self.llm_handler.generate_response(full_prompt)
        
        self.memory_manager.add_memory(
            self.agent_id,
            "thinking",
            f"Domain: {domain}, Prompt: {prompt[:50]}...",
            importance=2
        )
        
        return self.ensure_compliance(response, domain)
    
    def save_healthcare_report(self, report_type, content):
        """Save healthcare report to file"""
        filename = f"healthcare_{report_type}_{self.get_timestamp()}.txt"
        if 'write_file' in self.tools:
            self.use_tool('write_file', filename, content)
        return filename
    
    def get_timestamp(self):
        return datetime.now().strftime("%Y%m%d_%H%M%S")
    
    def get_status(self):
        return {
            "agent_id": self.agent_id,
            "agent_name": self.agent_name,
            "tools_available": list(self.tools.keys()),
            "memory_count": len(self.memory_manager.memories),
            "healthcare_domains": list(self.healthcare_domains.keys()),
            "status": "active"
        }