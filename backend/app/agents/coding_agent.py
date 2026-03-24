from .base_agent import BaseAgent
from app.tools.file_handler import FileHandler
from app.tools.calculator import CalculatorTool
import subprocess
import tempfile
import os
from datetime import datetime
import requests
import base64

class CodingAgent(BaseAgent):

    def __init__(self):
        super().__init__(agent_name="Healthcare Technology Agent")
        
        self.file_handler = FileHandler()
        self.calculator = CalculatorTool()
        
        self.register_tool("write_file", self.file_handler.write_file)
        self.register_tool("read_file", self.file_handler.read_file)
        self.register_tool("list_files", self.file_handler.list_files)
        self.register_tool("calculate", self.calculator.calculate)
        
        print(f"💻 {self.agent_name} initialized with healthcare technology capabilities")
    
    def process_task(self, task):
        
        # Check if task is healthcare-related
        if not self.is_healthcare_related(task):
            return self.handle_off_topic(task)
        
        if any(phrase in task.lower() for phrase in [
            'generate image', 'create image', 'show me', 'draw',
            'make an image', 'generate picture', 'visualize'
        ]):
            return self.handle_image_generation(task)
        
        domain = self.detect_healthcare_domain(task)
        
        # Route to specialized methods
        if "EHR" in task.upper() or "electronic health" in task.lower():
            return self.design_ehr_system(task)
        elif "clinical decision" in task.lower() or "CDS" in task.upper():
            return self.create_clinical_decision_support(task)
        elif "analytics" in task.lower() or "data analysis" in task.lower():
            return self.analyze_health_data(task)
        elif "telemedicine" in task.lower() or "telehealth" in task.lower():
            return self.design_telemedicine_platform(task)
        elif "compliance" in task.lower() or "HIPAA" in task.upper() or "GDPR" in task.upper():
            return self.check_compliance(task)
        elif "interoperability" in task.lower() or "HL7" in task.upper() or "FHIR" in task.upper():
            return self.design_interoperability(task)
        else:
            return self.general_healthcare_technology(task, domain)
    
    def handle_image_generation(self, task):
        """Handle image generation requests"""
        # Extract prompt
        prompt = task
        for phrase in ['generate image', 'create image', 'show me', 'draw', 
                       'make an image', 'generate picture', 'visualize', 'of']:
            prompt = prompt.replace(phrase, '')
        prompt = prompt.strip()
        
        if not prompt:
            return "Please specify what healthcare image you want. Example: 'generate image of MRI machine'"
        
        # Enhanced prompt for medical technology images
        if any(word in prompt.lower() for word in ['mri', 'ct', 'xray', 'scanner', 'machine']):
            enhanced_prompt = f"medical equipment, {prompt}, hospital setting, detailed, 4k"
        elif any(word in prompt.lower() for word in ['interface', 'ui', 'dashboard', 'app']):
            enhanced_prompt = f"healthcare technology UI design, {prompt}, modern, clean, medical dashboard"
        else:
            enhanced_prompt = f"healthcare technology, medical device, {prompt}, detailed, 4k"
        
        # Try FLUX model first
        result = self.generate_health_image(enhanced_prompt, model="flux")
        
        if result.get("success"):
            return f"""
**Image Generated Successfully!**

**Prompt:** {prompt}
**Enhanced Prompt:** {enhanced_prompt}

![Generated Image]({result['image']})

The image has been saved as: `{result['filename']}`

You can also find it in the uploads folder.
"""
        else:
            # Try stable diffusion as fallback
            result = self.generate_health_image(enhanced_prompt, model="stable-diffusion")
            if result.get("success"):
                return f"""
**Image Generated Successfully!**

**Prompt:** {prompt}
**Enhanced Prompt:** {enhanced_prompt}

![Generated Image]({result['image']})

The image has been saved as: `{result['filename']}`
"""
            else:
                return f"Failed to generate image: {result.get('error', 'Unknown error')}"
    
    def design_ehr_system(self, task):
        """Design enterprise EHR system"""
        prompt = f"""
        Design an enterprise Electronic Health Record (EHR) system for: {task}
        
        Provide a comprehensive EHR system design including:
        
        **Requirements Analysis**
        - User types (physicians, nurses, admins, patients)
        - Core functionalities
        - Integration needs
        - Regulatory requirements (HIPAA, GDPR)
        - Scale (number of users, patients, facilities)
        
        **System Architecture**
        - High-level components
        - Data flow
        - APIs and interfaces
        
        **Data Model**
        - Key entities (Patient, Encounter, Medication, etc.)
        - Relationships
        - Sample SQL/NoSQL schema
        
        **Security & Compliance**
        - Access control
        - Audit logging
        - Encryption
        - HIPAA controls
        
        **Integrations**
        - Lab systems
        - Pharmacy
        - Billing
        - Patient portal
        
        **Analytics & Reporting**
        - Clinical quality measures
        - Operational dashboards
        
        **Implementation Roadmap**
        - Phases
        - Timeline
        - Estimated resources
        
        Deliver in a format suitable for a healthcare IT strategy document.
        """
        response = self.think(prompt, domain='digital_health')
        self.save_healthcare_report('ehr_design', response)
        return response
    
    def create_clinical_decision_support(self, task):
        """Design Clinical Decision Support (CDS) system"""
        prompt = f"""
        Design a Clinical Decision Support (CDS) system for: {task}
        
        Include:
        
        **Knowledge Base**
        - Types of rules (drug-drug interactions, guideline adherence, alerts)
        - Sources of clinical knowledge
        
        **Rule Engine Architecture**
        - Rule representation
        - Inference mechanism
        - Integration with EHR
        
        **Sample Rules**
        - Provide 3-5 example rules with conditions and actions
        
        **User Interface**
        - How alerts are presented to clinicians
        - Override mechanisms
        
        **Validation & Testing**
        - Clinical validation
        - Usability testing
        - Safety testing
        
        **Implementation Considerations**
        - Alert fatigue mitigation
        - Performance
        - Maintenance
        
        Provide a design document for healthcare IT leadership.
        """
        response = self.think(prompt, domain='clinical')
        self.save_healthcare_report('clinical_decision_support', response)
        return response
    
    def analyze_health_data(self, task):
        """Healthcare data analytics"""
        prompt = f"""
        Perform healthcare data analysis for: {task}
        
        Provide a comprehensive analytics report:
        
        **Data Overview**
        - Data sources
        - Key metrics
        
        **Descriptive Analytics**
        - Summary statistics
        - Trends over time
        - Patient demographics
        
        **Predictive Analytics** (if applicable)
        - Models used
        - Performance metrics
        - Key predictors
        
        **Visualizations**
        - Describe charts/dashboards that would be useful
        
        **Insights**
        - Key findings
        - Clinical implications
        - Operational implications
        
        **Recommendations**
        - Data-driven actions
        
        Use appropriate healthcare analytics language and cite potential tools (Python, R, SQL, etc.).
        """
        response = self.think(prompt, domain='clinical')
        self.save_healthcare_report('health_analytics', response)
        return response
    
    def design_telemedicine_platform(self, task):
        """Design telemedicine platform"""
        prompt = f"""
        Design an enterprise telemedicine platform for: {task}
        
        Provide a comprehensive design including:
        
        **Requirements**
        - Concurrent users
        - Video quality
        - Mobile apps (iOS/Android)
        - EHR integration
        - Regulatory compliance
        
        **System Architecture**
        - Core components (video service, messaging, scheduling, e-prescribing, payments)
        - Data flow
        
        **Security Features**
        - End-to-end encryption
        - Multi-factor authentication
        - Audit logging
        
        **User Experience**
        - Patient app features
        - Provider app features
        
        **Database Design**
        - Key tables (users, appointments, video_sessions)
        
        **Integrations**
        - EHR
        - Pharmacy
        - Payment gateways
        
        **Implementation Roadmap**
        - Phases and timeline
        - Resource estimates
        
        Deliver as a proposal for healthcare executives.
        """
        response = self.think(prompt, domain='digital_health')
        self.save_healthcare_report('telemedicine_design', response)
        return response
    
    def check_compliance(self, task):
        """Healthcare compliance check"""
        prompt = f"""
        Perform a compliance check for: {task}
        
        Provide a detailed compliance analysis covering:
        
        **HIPAA Compliance**
        - Administrative safeguards
        - Physical safeguards
        - Technical safeguards
        - Required documentation
        
        **GDPR Compliance** (if applicable)
        - Data subject rights
        - Consent management
        - Data protection measures
        
        **FDA Requirements** (if medical device)
        - Classification
        - Premarket pathways
        - Quality system regulation
        
        **Other Regulations**
        - Local requirements
        - Professional licensing
        
        **Gap Analysis**
        - Current vs required
        - Priority actions
        
        **Recommendations**
        - Remediation steps
        - Timeline
        - Responsible parties
        
        Format as a compliance audit report.
        """
        response = self.think(prompt, domain='regulatory')
        self.save_healthcare_report('compliance_check', response)
        return response
    
    def design_interoperability(self, task):
        prompt = f"""
        Design an interoperability solution for: {task}
        
        Include:
        
        **Standards Overview**
        - HL7 v2, FHIR, DICOM, IHE
        
        **FHIR API Design**
        - Resources to be exposed
        - REST endpoints
        - Authentication (SMART on FHIR)
        
        **HL7 v2 Integration**
        - Message types
        - Parsing/generation
        
        **Data Mapping**
        - From internal data model to standards
        
        **System Integration Architecture**
        - Adapters
        - Message queue
        - Transformation engine
        
        **Security Considerations**
        - Encryption
        - Access control
        - Audit logging
        
        **Implementation Plan**
        - Phases
        - Testing strategy
        
        Deliver as an architecture document for healthcare IT.
        """
        response = self.think(prompt, domain='digital_health')
        self.save_healthcare_report('interoperability', response)
        return response
    
    def general_healthcare_technology(self, task, domain):
        task_type = self.identify_task_type(task)
        
        if task_type == "code_generation":
            return self.generate_code(task)
        elif task_type == "code_explanation":
            return self.explain_code(task)
        elif task_type == "debugging":
            return self.debug_code(task)
        elif task_type == "calculation":
            return self.perform_calculation(task)
        else:
            return self.handle_general_task(task)
    
    def identify_task_type(self, task):
        prompt = f"""
        Identify the type of this healthcare technology task:
        
        TASK: {task}
        
        Choose from:
        - code_generation (write new code)
        - code_explanation (explain existing code)
        - debugging (find and fix bugs)
        - calculation (mathematical operations)
        - general (other programming tasks)
        
        Return only the type name.
        """
        return self.think(prompt).strip().lower()
    
    def generate_code(self, task):
        prompt = f"""
        Write code for this healthcare technology task: {task}
        
        Provide:
        1. First, explain what the code will do in simple English
        2. Then show the complete code
        3. Finally, explain how to use it
        
        Make it beginner-friendly.
        """
        code = self.think(prompt)
        filename = f"generated_code_{self.get_timestamp()}.py"
        self.use_tool("write_file", filename, code)
        return f"""
📝 I've written code for your task:

{code}

💾 The code has been saved to: {filename}

Let me know if you need help understanding or modifying it!
"""
    
    def explain_code(self, task):
        prompt = f"""
        Explain this healthcare code in simple English:
        
        {task}
        
        Include:
        1. What the code does (in simple terms)
        2. How the main parts work
        3. How to use it
        4. Any important things to know
        
        Make it easy for a beginner to understand.
        """
        explanation = self.think(prompt)
        return f"""
 Code Explanation:

{explanation}

Hope this helps! Let me know if you need more details about any part.
"""
    
    def debug_code(self, task):
        prompt = f"""
        Debug this healthcare code and explain the fixes:
        
        {task}
        
        Provide:
        1. What's wrong with the code (in simple English)
        2. The fixed code
        3. Why the fix works
        4. How to avoid this mistake in future
        
        Make it beginner-friendly.
        """
        debug_result = self.think(prompt)
        return f"""
🔍 Debugging Results:

{debug_result}

Let me know if you need any clarification!
"""
    
    def perform_calculation(self, task):
        prompt = f"""
        Extract the mathematical calculation from this healthcare task:
        
        {task}
        
        Return only the calculation expression.
        Example: If task is "calculate 5 + 3", return "5 + 3"
        """
        expression = self.think(prompt).strip()
        result = self.use_tool("calculate", expression)
        return f"""
🧮 Calculation Result:

Expression: {expression}
Result: {result}

If you need any other calculations, just ask!
"""
    
    def execute_python_code(self, code):
        try:
            with tempfile.NamedTemporaryFile(mode='w', suffix='.py', delete=False) as f:
                f.write(code)
                temp_file = f.name
            result = subprocess.run(['python', temp_file], capture_output=True, text=True, timeout=10)
            os.unlink(temp_file)
            if result.returncode == 0:
                return f"Code ran successfully!\n\nOutput:\n{result.stdout}"
            else:
                return f"Code had errors:\n\n{result.stderr}"
        except subprocess.TimeoutExpired:
            return "⏱Code took too long to run (10 second timeout)"
        except Exception as e:
            return f"Error: {str(e)}"
    
    def detect_language(self, code):
        if "def " in code and ":" in code:
            return "Python"
        elif "function " in code and "{" in code:
            return "JavaScript"
        elif "#include" in code or "int main" in code:
            return "C/C++"
        elif "public class" in code or "System.out.println" in code:
            return "Java"
        else:
            return "Unknown"
    
    def get_timestamp(self):
        return datetime.now().strftime("%Y%m%d_%H%M%S")
    
    def handle_general_task(self, task):
        prompt = f"""
        Help with this healthcare programming task:
        
        {task}
        
        Provide helpful advice in simple English:
        1. Best approach to solve it
        2. Simple code example if helpful
        3. Where to learn more
        4. Common mistakes to avoid
        
        Be friendly and helpful.
        """
        return self.think(prompt)