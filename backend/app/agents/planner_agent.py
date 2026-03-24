from .base_agent import BaseAgent
from app.tools.file_handler import FileHandler
from datetime import datetime
import os
import requests
import base64

class PlannerAgent(BaseAgent):
    
    def __init__(self):
        super().__init__(agent_name="Healthcare Planning Agent")
        
        self.file_handler = FileHandler()
        
        self.register_tool("write_file", self.file_handler.write_file)
        self.register_tool("read_file", self.file_handler.read_file)
        
        print(f" {self.agent_name} initialized with healthcare planning capabilities")
    
    def process_task(self, task):
        """Process planning tasks with healthcare domain enforcement"""
        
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
        if "strategic" in task.lower() or "strategy" in task.lower():
            return self.create_healthcare_strategic_plan(task)
        elif "clinical operations" in task.lower() or "hospital operations" in task.lower():
            return self.plan_clinical_operations(task)
        elif "financial" in task.lower() or "budget" in task.lower() or "revenue" in task.lower():
            return self.create_healthcare_financial_plan(task)
        elif "risk" in task.lower() or "safety" in task.lower() or "compliance" in task.lower():
            return self.create_risk_management_plan(task)
        elif "workforce" in task.lower() or "staffing" in task.lower() or "hiring" in task.lower():
            return self.plan_workforce(task)
        elif "facility" in task.lower() or "hospital" in task.lower() or "clinic" in task.lower():
            return self.plan_facility(task)
        else:
            return self.create_simple_plan(task)
    
    def handle_image_generation(self, task):
        """Handle image generation requests for planning"""
        # Extract prompt
        prompt = task
        for phrase in ['generate image', 'create image', 'show me', 'draw', 
                       'make an image', 'generate picture', 'visualize', 'of']:
            prompt = prompt.replace(phrase, '')
        prompt = prompt.strip()
        
        if not prompt:
            return "Please specify what planning visualization you want. Example: 'generate image of hospital floor plan'"
        
        # Enhanced prompt for planning/architecture images
        if any(word in prompt.lower() for word in ['floor plan', 'layout', 'blueprint', 'design']):
            enhanced_prompt = f"architectural blueprint, hospital floor plan, {prompt}, detailed, professional"
        elif any(word in prompt.lower() for word in ['timeline', 'chart', 'graph', 'diagram']):
            enhanced_prompt = f"professional Gantt chart, project timeline, {prompt}, healthcare project"
        elif any(word in prompt.lower() for word in ['workflow', 'process', 'flowchart']):
            enhanced_prompt = f"flowchart diagram, healthcare workflow, {prompt}, clear, educational"
        else:
            enhanced_prompt = f"healthcare planning visualization, {prompt}, professional, 4k"
        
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
                return f" Failed to generate image: {result.get('error', 'Unknown error')}"
    
    def create_healthcare_strategic_plan(self, task):
        """Create enterprise healthcare strategic plan"""
        prompt = f"""
        Create a comprehensive healthcare strategic plan for: {task}
        
        Provide an enterprise-level plan including:
        
        **Executive Summary**
        - Vision, mission, values
        - Strategic objectives
        - Key metrics
        
        **Situation Analysis**
        - Internal strengths & weaknesses
        - External opportunities & threats
        - Competitive landscape
        
        **Strategic Objectives** (3-5)
        - Each with measurable targets and initiatives
        
        **Key Initiatives**
        - Description
        - Timeline
        - Budget estimate
        - Expected outcomes
        
        **KPIs & Metrics**
        - Clinical quality
        - Operational efficiency
        - Financial performance
        - Patient satisfaction
        
        **Resource Allocation**
        - Budget by initiative
        - Staffing needs
        
        **Risk Assessment**
        - Key risks and mitigation
        
        **Implementation Roadmap**
        - Phases over 3 years
        
        Format for presentation to board/executives.
        """
        response = self.think(prompt, domain='general_healthcare')
        self.save_healthcare_report('strategic_plan', response)
        return f"""
 **Healthcare Strategic Plan**

{response}

 Plan saved to healthcare_strategic_plan_{self.get_timestamp()}.txt

Would you like me to refine any section or add more details?
"""
    
    def plan_clinical_operations(self, task):
        """Plan clinical operations"""
        prompt = f"""
        Create a clinical operations plan for: {task}
        
        Include:
        
        **Staffing Plan**
        - Physicians, nurses, support staff by department
        - Ratios and schedules
        
        **Patient Flow**
        - Admission process
        - Discharge planning
        - Transfer coordination
        
        **Clinical Pathways**
        - For common conditions
        - Expected length of stay
        
        **Operational Processes**
        - Rounds, handoffs, communication
        
        **Quality Metrics**
        - Current and target performance
        - Improvement initiatives
        
        **Risk Management**
        - Patient safety protocols
        
        Deliver as an operational excellence document.
        """
        response = self.think(prompt, domain='clinical')
        self.save_healthcare_report('clinical_operations', response)
        return f"""
 **Clinical Operations Plan**

{response}

Let me know if you need more details on specific areas.
"""
    
    def create_healthcare_financial_plan(self, task):
        """Create healthcare financial plan"""
        prompt = f"""
        Create a financial plan for: {task}
        
        Provide:
        
        **Revenue Projections** (3 years)
        - By service line
        - Growth assumptions
        
        **Expense Projections** (3 years)
        - Staff, supplies, equipment, facilities, IT, marketing
        
        **Profit & Loss Statement**
        - Revenue, expenses, net income, margin
        
        **Capital Expenditure Plan**
        - Major equipment and investments
        
        **Break-Even Analysis**
        - Fixed/variable costs, break-even volume
        
        **Key Financial Metrics**
        - EBITDA, days in AR, current ratio
        
        **Financial Risks**
        - Reimbursement changes, bad debt
        
        **Recommendations**
        - Cost containment, revenue cycle improvements
        
        Format as a financial planning document.
        """
        response = self.think(prompt, domain='general_healthcare')
        self.save_healthcare_report('financial_plan', response)
        return f"""
 **Healthcare Financial Plan**

{response}

Let's discuss if you need adjustments.
"""
    
    def create_risk_management_plan(self, task):
        """Create healthcare risk management plan"""
        prompt = f"""
        Create a risk management plan for: {task}
        
        Include:
        
        **Risk Identification**
        - Clinical risks (medication errors, falls, infections)
        - Operational risks (staff shortages, equipment failure)
        - Financial risks (reimbursement cuts)
        - Legal/regulatory risks (HIPAA violations, malpractice)
        
        **Risk Assessment**
        - Probability and impact matrix
        
        **Mitigation Strategies**
        - For each major risk
        
        **Incident Reporting System**
        - Process description
        
        **Emergency Preparedness**
        - Disaster plans
        
        **Training & Education**
        - Staff training on risk management
        
        **Monitoring & Reporting**
        - Key risk indicators
        - Reporting cadence
        
        Deliver as a comprehensive risk management document.
        """
        response = self.think(prompt, domain='clinical')
        self.save_healthcare_report('risk_management', response)
        return f"""
 **Healthcare Risk Management Plan**

{response}

Review and let me know if you need more details.
"""
    
    def plan_workforce(self, task):
        """Plan healthcare workforce"""
        prompt = f"""
        Create a healthcare workforce plan for: {task}
        
        Include:
        
        **Current Workforce Analysis**
        - FTEs by role, vacancies, turnover
        
        **Projected Needs** (3 years)
        - Growth assumptions, new services
        
        **Recruitment Plan**
        - Sources, timeline, budget
        
        **Compensation & Benefits**
        - Salary ranges, bonus structure, benefits package
        
        **Retention Strategies**
        - Career development, work-life balance, recognition
        
        **Training & Development**
        - Orientation, continuing education, leadership programs
        
        **Workforce Metrics**
        - Satisfaction, retention, time-to-fill
        
        Provide a strategic workforce plan.
        """
        response = self.think(prompt, domain='general_healthcare')
        self.save_healthcare_report('workforce_plan', response)
        return f"""
 **Healthcare Workforce Plan**

{response}

Let me know if you need adjustments.
"""
    
    def plan_facility(self, task):
        """Plan healthcare facility"""
        prompt = f"""
        Create a healthcare facility plan for: {task}
        
        Include:
        
        **Space Requirements**
        - Clinical areas (ED, ICU, OR, inpatient, outpatient)
        - Support areas (admin, staff, storage)
        
        **Design Requirements**
        - Clinical standards, technology infrastructure, sustainability
        
        **Project Timeline**
        - Planning, permitting, construction, commissioning
        
        **Budget Estimates**
        - Construction, equipment, technology, contingencies
        
        **Regulatory Requirements**
        - Building codes, licensing, ADA
        
        **Operational Considerations**
        - Patient flow, staff workflows
        
        Provide a facility planning document.
        """
        response = self.think(prompt, domain='general_healthcare')
        self.save_healthcare_report('facility_plan', response)
        return f"""
 **Healthcare Facility Plan**

{response}

Let's refine as needed.
"""
    
    def create_simple_plan(self, task):
        prompt = f"""
        Create a simple, step-by-step plan for this healthcare-related task:
        
        {task}
        
        Include:
        1.  Main steps
        2. ⏱ Estimated time per step
        3.  Resources needed
        4.  Potential challenges
        
        Use clear, actionable language. If the task is complex, structure it with phases.
        """
        plan = self.think(prompt, domain='general_healthcare')
        filename = f"project_plan_{self.get_timestamp()}.txt"
        self.use_tool("write_file", filename, plan)
        return f"""
 Project Plan:

{plan}

 Plan saved to: {filename}

Let me know if you'd like me to:
- Break down any step further
- Adjust the timeline
- Add more details
"""
    
    def get_timestamp(self):
        return datetime.now().strftime("%Y%m%d_%H%M%S")