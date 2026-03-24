from .base_agent import BaseAgent
from app.tools.web_search import WebSearchTool
from app.tools.file_handler import FileHandler
from datetime import datetime
import os
import requests
import base64

class ResearchAgent(BaseAgent):
    
    def __init__(self):
        super().__init__(agent_name="Healthcare Research Agent")
        
        self.search_tool = WebSearchTool()
        self.file_handler = FileHandler()
        
        self.register_tool("web_search", self.search_tool.search)
        self.register_tool("search_and_summarize", self.search_tool.search_and_summarize)
        self.register_tool("save_to_file", self.file_handler.save_conversation)
        
        print(f"🔬 {self.agent_name} initialized with enterprise healthcare research capabilities")
    
    def process_task(self, task):
        """Process research task with healthcare domain enforcement"""
        
        # Check if task is healthcare-related
        if not self.is_healthcare_related(task):
            return self.handle_off_topic(task)
        
        if any(phrase in task.lower() for phrase in [
            'generate image', 'create image', 'show me', 'draw',
            'make an image', 'generate picture', 'visualize'
        ]):
            return self.handle_image_generation(task)
        
        domain = self.detect_healthcare_domain(task)
        
        # Route to specialized methods based on keywords
        if "clinical trial" in task.lower():
            return self.search_clinical_trials(task)
        elif "medical literature" in task.lower() or "research paper" in task.lower():
            return self.search_medical_literature(task)
        elif "drug" in task.lower() or "pharmaceutical" in task.lower():
            return self.search_drug_database(task)
        elif "competitor" in task.lower():
            return self.analyze_healthcare_competitors(task)
        elif "market" in task.lower() or "trend" in task.lower():
            return self.analyze_healthcare_market(task)
        elif "regulatory" in task.lower() or "FDA" in task.lower() or "compliance" in task.lower():
            return self.get_regulatory_updates(task)
        else:
            # Fallback to enhanced research
            return self.general_healthcare_research(task, domain)
    
    def handle_image_generation(self, task):
        """Handle image generation requests"""
        # Extract prompt
        prompt = task
        for phrase in ['generate image', 'create image', 'show me', 'draw', 
                       'make an image', 'generate picture', 'visualize', 'of']:
            prompt = prompt.replace(phrase, '')
        prompt = prompt.strip()
        
        if not prompt:
            return "Please specify what healthcare image you want. Example: 'generate image of human heart anatomy'"
        
        # Detect image type for better prompt engineering
        if any(word in prompt.lower() for word in ['anatomy', 'body', 'heart', 'brain', 'lungs', 'skeleton']):
            enhanced_prompt = f"detailed anatomical illustration of {prompt}, medical textbook style, labeled, 4k"
        elif any(word in prompt.lower() for word in ['disease', 'cancer', 'diabetes', 'condition']):
            enhanced_prompt = f"medical visualization of {prompt}, educational, showing affected areas"
        elif any(word in prompt.lower() for word in ['cell', 'molecule', 'dna', 'protein']):
            enhanced_prompt = f"scientific illustration of {prompt}, molecular biology, detailed"
        else:
            enhanced_prompt = f"medical illustration, healthcare, {prompt}, educational, 4k"
        
        # Try FLUX model first (better for medical)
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
    
    def search_clinical_trials(self, task):
        """Clinical trials analysis"""
        search_query = f"clinical trials {task} phase results 2026"
        results = self.use_tool("web_search", search_query, num_results=10)
        
        prompt = f"""
        Analyze clinical trials data for: {task}
        
        Search results: {results}
        
        Provide a comprehensive clinical trials analysis:
        
        **CLINICAL TRIALS OVERVIEW**
        - Number of trials found
        - Phases represented
        - Key indications
        
        **KEY TRIALS SUMMARY**
        For top 3-5 trials, include:
        - Trial ID/Name
        - Phase
        - Patient population
        - Intervention
        - Primary outcomes
        - Key results (if available)
        - Sponsor
        
         **EFFICACY & SAFETY HIGHLIGHTS**
        - Summary of efficacy data
        - Notable adverse events
        - Subgroup findings
        
        **COMPETITIVE LANDSCAPE**
        - How these trials compare to competitors
        - Differentiation factors
        
        **STRATEGIC INSIGHTS**
        - Implications for drug development
        - Regulatory pathway considerations
        - Commercial potential
        
        Format as an enterprise-grade report suitable for healthcare executives.
        """
        response = self.think(prompt, domain='research')
        self.save_healthcare_report('clinical_trials', response)
        return response
    
    def search_medical_literature(self, task):
        """Medical literature review"""
        search_query = f"PubMed systematic review meta-analysis {task} 2026"
        results = self.use_tool("web_search", search_query, num_results=15)
        
        prompt = f"""
        Review medical literature for: {task}
        
        Search results: {results}
        
        Provide a structured literature review:
        
        **LITERATURE OVERVIEW**
        - Number of relevant papers
        - Types of studies (RCTs, reviews, meta-analyses)
        - Key journals
        
        **KEY FINDING**
        For 3-5 most impactful papers:
        - Title & authors
        - Study design
        - Population
        - Intervention/Exposure
        - Main outcomes
        - Key results
        - Limitations
        - Quality assessment
        
         **EVIDENCE SYNTHESIS**
        - Consistent findings
        - Conflicting results
        - Evidence gaps
        
         **CLINICAL IMPLICATIONS**
        - How findings affect practice
        - Guidelines impact
        
         **RESEARCH GAPS & FUTURE DIRECTIONS**
        
        Format for healthcare researchers and decision-makers.
        """
        response = self.think(prompt, domain='research')
        self.save_healthcare_report('literature_review', response)
        return response
    
    def search_drug_database(self, task):
        """Drug information analysis"""
        search_query = f"drug database {task} FDA EMA approved indications safety 2026"
        results = self.use_tool("web_search", search_query, num_results=10)
        
        prompt = f"""
        Provide detailed drug information for: {task}
        
        Search results: {results}
        
        Create a comprehensive drug profile:
        
         **DRUG PROFILE**
        
        **Basic Information**
        - Generic name
        - Brand names
        - Manufacturer
        - Drug class
        - Mechanism of action
        
        **Regulatory Status**
        - FDA approval date
        - EMA approval date
        - Approved indications
        - Orphan drug status (if any)
        
        **Clinical Data**
        - Key clinical trials
        - Efficacy summary
        - Safety profile
        - Common adverse events
        - Serious adverse events
        - Contraindications
        
        **Dosage & Administration**
        - Standard dosage
        - Route of administration
        - Special populations
        
        **Competitive Landscape**
        - Competitor drugs
        - Market positioning
        - Patent status
        
        **Reimbursement & Market Access**
        - Formulary status
        - Pricing insights
        
        **Clinical Pearls**
        - Key prescribing information
        - Drug interactions
        - Monitoring requirements
        
        Provide in a format suitable for formulary review or market assessment.
        """
        response = self.think(prompt, domain='pharma')
        self.save_healthcare_report('drug_analysis', response)
        return response
    
    def analyze_healthcare_competitors(self, task):
        """Healthcare competitor analysis"""
        search_query = f"healthcare competitors market share analysis {task} 2026"
        results = self.use_tool("web_search", search_query, num_results=15)
        
        prompt = f"""
        Perform competitor analysis in healthcare for: {task}
        
        Search results: {results}
        
        Deliver a structured competitor analysis:
        
         **COMPETITOR LANDSCAPE**
        
        **Market Overview**
        - Total market size
        - Growth rate
        - Key players
        
        **Top Competitors** (3-5)
        For each:
        - Company overview
        - Market share
        - Key products/services
        - Pipeline (if relevant)
        - Financial highlights (revenue, R&D spend)
        - Strengths
        - Weaknesses
        - Recent strategic moves
        
        **Competitive Positioning Matrix**
        - Compare on key dimensions (efficacy, safety, price, market access, innovation)
        
        **Gaps & Opportunities**
        - Underserved areas
        - Competitor weaknesses to exploit
        - Market needs
        
        **Strategic Recommendations**
        - Short-term (0-6 months)
        - Medium-term (6-18 months)
        - Long-term (18-36 months)
        
        Format as an enterprise strategic report.
        """
        response = self.think(prompt, domain='general_healthcare')
        self.save_healthcare_report('competitor_analysis', response)
        return response
    
    def analyze_healthcare_market(self, task):
        """Healthcare market trend analysis"""
        search_query = f"healthcare market trends forecast {task} 2026-2030"
        results = self.use_tool("web_search", search_query, num_results=15)
        
        prompt = f"""
        Analyze healthcare market trends for: {task}
        
        Search results: {results}
        
        Provide a comprehensive market analysis:
        
         **MARKET ANALYSIS REPORT**
        
        **Market Size & Growth**
        - Current market size
        - 5-year CAGR
        - Segment breakdown
        
        **Key Trends**
        - Trend 1: description, drivers, impact
        - Trend 2: description, drivers, impact
        - Trend 3: description, drivers, impact
        
        **Geographic Analysis**
        - North America
        - Europe
        - Asia-Pacific
        - Rest of World
        
        **Emerging Technologies**
        - AI/ML
        - Digital therapeutics
        - Telemedicine
        - Wearables
        - Genomics
        
        **Market Drivers & Restraints**
        
        **Opportunities & Threats**
        
        **Strategic Recommendations**
        - Where to invest
        - Where to partner
        - Where to be cautious
        
        Provide an enterprise-grade market intelligence report.
        """
        response = self.think(prompt, domain='general_healthcare')
        self.save_healthcare_report('market_analysis', response)
        return response
    
    def get_regulatory_updates(self, task):
        """Regulatory updates (FDA, EMA, etc.)"""
        search_query = f"FDA EMA regulatory updates {task} 2026"
        results = self.use_tool("web_search", search_query, num_results=10)
        
        prompt = f"""
        Summarize recent regulatory updates for: {task}
        
        Search results: {results}
        
        Create a regulatory update briefing:
        
         **REGULATORY UPDATE**
        
        **FDA Updates**
        - New approvals
        - Guideline changes
        - Advisory committee meetings
        - Warning letters / recalls (if relevant)
        
        **EMA Updates**
        - CHMP recommendations
        - New marketing authorizations
        - Safety updates
        
        **Other Regulators** (if applicable)
        - MHRA, PMDA, etc.
        
        **Impact Assessment**
        - How these changes affect your product/portfolio
        - Required actions
        - Timeline for compliance
        
        **Strategic Implications**
        - Opportunities
        - Risks
        
        Format as a briefing for regulatory affairs and strategy teams.
        """
        response = self.think(prompt, domain='regulatory')
        self.save_healthcare_report('regulatory_update', response)
        return response
    
    def general_healthcare_research(self, task, domain):
        """Enhanced general research with healthcare focus"""
        prompt = f"""
        Conduct comprehensive healthcare research on: {task}
        
        Domain: {domain}
        
        Provide an enterprise-level research report including:
        1. Executive Summary
        2. Background & Context
        3. Detailed Findings
        4. Market Implications
        5. Strategic Recommendations
        6. Future Outlook
        7. References (if applicable)
        
        Ensure depth, evidence base, and actionable insights.
        """
        response = self.think(prompt, domain)
        self.save_healthcare_report('general_research', response)
        return response
    
    def generate_search_query(self, task):
        """Generate optimized search query"""
        prompt = f"""
        Convert this healthcare research task into an effective web search query:
        
        TASK: {task}
        
        Return only the search query, nothing else.
        """
        return self.think(prompt).strip()
    
    def create_summary(self, task, query, results):
        """Legacy method – keep for compatibility but redirect to enhanced version"""
        return self.general_healthcare_research(task, self.detect_healthcare_domain(task))
    
    def get_current_timestamp(self):
        return datetime.now().strftime("%Y-%m-%d %H:%M:%S")