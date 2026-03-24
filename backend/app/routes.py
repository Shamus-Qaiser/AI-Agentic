from flask import Blueprint, request, jsonify, send_file
from app.models import Conversation, Task, db
from app.agents.research_agent import ResearchAgent
from app.agents.coding_agent import CodingAgent
from app.agents.planner_agent import PlannerAgent
from app.utils.voice_handler import VoiceHandler
from app.tasks.task_manager import TaskManager
from sqlalchemy import text, inspect 
import uuid
from datetime import datetime
import traceback
import sys
import json
import os
import threading
from werkzeug.utils import secure_filename
import base64
import requests

# Configuration for file upload
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'pdf', 'doc', 'docx', 'txt', 'py', 'js', 'java', 'cpp', 'html', 'css'}

# .env se Hugging Face API key
HF_API_KEY = os.getenv('HUGGINGFACE_API_KEY')

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# Initialize voice handler and task manager
voice_handler = VoiceHandler()
task_manager = TaskManager()

# Voice threading globals
voice_thread = None
voice_active = False
voice_stop_event = None

main = Blueprint('main', __name__)

research_agent = None
coding_agent = None
planner_agent = None

def get_research_agent():
    """Research agent instance lao"""
    global research_agent
    try:
        if research_agent is None:
            print(" Initializing Research Agent...")
            research_agent = ResearchAgent()
            print(" Research Agent initialized")
        return research_agent
    except Exception as e:
        print(f" Error initializing Research Agent: {e}")
        traceback.print_exc()
        return None

def get_coding_agent():
    """Coding agent instance lao"""
    global coding_agent
    try:
        if coding_agent is None:
            print(" Initializing Coding Agent...")
            coding_agent = CodingAgent()
            print(" Coding Agent initialized")
        return coding_agent
    except Exception as e:
        print(f" Error initializing Coding Agent: {e}")
        traceback.print_exc()
        return None

def get_planner_agent():
    """Planner agent instance lao"""
    global planner_agent
    try:
        if planner_agent is None:
            print(" Initializing Planner Agent...")
            planner_agent = PlannerAgent()
            print(" Planner Agent initialized")
        return planner_agent
    except Exception as e:
        print(f" Error initializing Planner Agent: {e}")
        traceback.print_exc()
        return None

@main.route('/')
def home():
    """Home/root endpoint"""
    return jsonify({
        "message": "🤖 AI Agentic Platform API",
        "version": "1.0.0",
        "status": "running",
        "endpoints": {
            "/api/agents": "List all agents",
            "/api/execute": "Execute task with agent",
            "/api/chat": "Chat with agent",
            "/api/tasks": "Get task history",
            "/api/conversations": "Get conversation history",
            "/api/status": "System status",
            "/api/multi-agent": "Multi-agent workflow",
            "/api/debug": "Debug information",
            "/api/upload": "Upload file",
            "/api/generate-image": "Generate Image via Hugging Face",
            "/api/generate-music": "Generate Music via Hugging Face",
            "/api/voice/start": "Start voice interaction",
            "/api/voice/stop": "Stop voice interaction",
            "/api/voice/speak": "Make agent speak",
            "/api/task/background": "Create background task",
            "/api/task/status/<task_id>": "Get task status"
        }
    })

@main.route('/api/agents', methods=['GET'])
def list_agents():
    """Available agents ki list bhejo"""
    try:
        agents = [
            {
                "id": "research",
                "name": "Research Agent",
                "description": "Web search, information gathering, analysis",
                "capabilities": ["web_search", "report_generation", "data_analysis"],
                "status": "active"
            },
            {
                "id": "coding",
                "name": "Coding Agent",
                "description": "Code generation, debugging, execution",
                "capabilities": ["code_generation", "debugging", "code_explanation"],
                "status": "active"
            },
            {
                "id": "planner",
                "name": "Planner Agent",
                "description": "Task breakdown, workflow creation, planning",
                "capabilities": ["task_breakdown", "workflow_creation", "resource_estimation"],
                "status": "active"
            }
        ]
        
        return jsonify({
            "success": True,
            "agents": agents,
            "count": len(agents)
        })
    except Exception as e:
        print(f" Error in /api/agents: {e}")
        traceback.print_exc()
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@main.route('/api/status', methods=['GET'])
def system_status():
    """System status check endpoint"""
    try:
        print("=" * 50)
        print(" STATUS API CALLED")
        print("=" * 50)
        
        response_data = {
            "success": True,
            "status": "operational",
            "message": "Backend is running properly",
            "timestamp": datetime.utcnow().isoformat(),
            "version": "1.0.0"
        }
        
        try:
            db.session.execute(text("SELECT 1")).first()
            response_data["database"] = "connected"
            print("Database connected")
        except Exception as db_err:
            response_data["database"] = f"error: {str(db_err)}"
            print(f" Database error: {db_err}")
        
        # Agents check
        agents_status = []
        
        # Research Agent
        try:
            agent = get_research_agent()
            if agent:
                agents_status.append({
                    "id": "research",
                    "name": agent.agent_name if hasattr(agent, 'agent_name') else "Research Agent",
                    "status": "active"
                })
            else:
                agents_status.append({
                    "id": "research",
                    "name": "Research Agent",
                    "status": "error",
                    "error": "Failed to initialize"
                })
        except Exception as e:
            agents_status.append({
                "id": "research",
                "name": "Research Agent",
                "status": "error",
                "error": str(e)
            })
        
        # Coding Agent
        try:
            agent = get_coding_agent()
            if agent:
                agents_status.append({
                    "id": "coding",
                    "name": agent.agent_name if hasattr(agent, 'agent_name') else "Coding Agent",
                    "status": "active"
                })
            else:
                agents_status.append({
                    "id": "coding",
                    "name": "Coding Agent",
                    "status": "error",
                    "error": "Failed to initialize"
                })
        except Exception as e:
            agents_status.append({
                "id": "coding",
                "name": "Coding Agent",
                "status": "error",
                "error": str(e)
            })
        
        # Planner Agent
        try:
            agent = get_planner_agent()
            if agent:
                agents_status.append({
                    "id": "planner",
                    "name": agent.agent_name if hasattr(agent, 'agent_name') else "Planner Agent",
                    "status": "active"
                })
            else:
                agents_status.append({
                    "id": "planner",
                    "name": "Planner Agent",
                    "status": "error",
                    "error": "Failed to initialize"
                })
        except Exception as e:
            agents_status.append({
                "id": "planner",
                "name": "Planner Agent",
                "status": "error",
                "error": str(e)
            })
        
        response_data["agents"] = agents_status
        
        try:
            total_tasks = Task.query.count()
            completed_tasks = Task.query.filter_by(status='completed').count()
            total_conversations = Conversation.query.count()
            
            response_data["statistics"] = {
                "total_tasks": total_tasks,
                "completed_tasks": completed_tasks,
                "total_conversations": total_conversations,
                "success_rate": (completed_tasks / total_tasks * 100) if total_tasks > 0 else 0
            }
            print(" Statistics loaded")
        except Exception as stat_err:
            response_data["statistics"] = {
                "error": str(stat_err)
            }
            print(f" Statistics error: {stat_err}")
        
        print(" Status response prepared")
        return jsonify(response_data)
        
    except Exception as e:
        print(" CRITICAL ERROR IN STATUS ENDPOINT")
        print(f"Error type: {type(e).__name__}")
        print(f"Error message: {str(e)}")
        print("\n Full traceback:")
        traceback.print_exc(file=sys.stdout)
        print("=" * 50)
        
        return jsonify({
            "success": False,
            "status": "error",
            "error": str(e),
            "error_type": type(e).__name__
        }), 500

@main.route('/api/multi-agent', methods=['POST', 'OPTIONS'])
def multi_agent_workflow():
    """Multi-agent workflow endpoint"""
    try:
        if request.method == 'OPTIONS':
            return '', 200
            
        data = request.get_json()
        
        if not data or 'task' not in data:
            return jsonify({
                "success": False,
                "error": "Task description is required"
            }), 400
        
        task_description = data['task']
        agents_to_use = data.get('agents', ['planner', 'research', 'coding'])
        
        task_id = str(uuid.uuid4())
        
        task = Task(
            task_id=task_id,
            description=f"Multi-agent: {task_description}",
            agent_type="multi",
            status='processing',
            created_at=datetime.utcnow()
        )
        db.session.add(task)
        db.session.commit()
        
        results = []
        
        for agent_id in agents_to_use:
            if agent_id == 'planner':
                agent = get_planner_agent()
                agent_task = f"Plan and breakdown: {task_description}"
            elif agent_id == 'research':
                agent = get_research_agent()
                agent_task = f"Research aspects of: {task_description}"
            elif agent_id == 'coding':
                agent = get_coding_agent()
                agent_task = f"Write code related to: {task_description}"
            else:
                continue
            
            if agent:
                try:
                    result = agent.process_task(agent_task)
                    
                    # Format result properly
                    final_output = ""
                    if isinstance(result, dict) and 'output' in result:
                        final_output = result['output']
                    elif hasattr(result, 'content'):
                        final_output = result.content
                    else:
                        final_output = str(result)
                    
                    results.append({
                        "agent": agent.agent_name,
                        "agent_id": agent_id,
                        "task": agent_task,
                        "result": final_output,
                        "status": "success"
                    })
                except Exception as agent_err:
                    results.append({
                        "agent": agent_id.capitalize() + " Agent",
                        "agent_id": agent_id,
                        "task": agent_task,
                        "error": str(agent_err),
                        "status": "failed"
                    })
        
        task.status = 'completed'
        task.result = str(results)
        task.completed_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            "success": True,
            "task_id": task_id,
            "results": results,
            "message": "Multi-agent workflow completed"
        })
        
    except Exception as e:
        print(f" Multi-agent error: {e}")
        traceback.print_exc()
        
        if 'task' in locals():
            task.status = 'failed'
            task.result = str(e)
            db.session.commit()
        
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@main.route('/api/execute', methods=['POST', 'OPTIONS'])
def execute_task():
    """Execute task with specific agent"""
    try:
        if request.method == 'OPTIONS':
            return '', 200
            
        data = request.get_json()
        
        if not data or 'task' not in data:
            return jsonify({
                "success": False,
                "error": "Task description is required"
            }), 400
        
        task_description = data['task']
        agent_type = data.get('agent_type', 'auto')
        
        task_id = str(uuid.uuid4())
        
        task = Task(
            task_id=task_id,
            description=task_description,
            agent_type=agent_type,
            status='processing',
            created_at=datetime.utcnow()
        )
        db.session.add(task)
        db.session.commit()
        
        if agent_type == 'research' or (agent_type == 'auto' and any(k in task_description.lower() for k in ['research', 'search', 'find', 'analyze'])):
            agent = get_research_agent()
            agent_name = "Research Agent"
        elif agent_type == 'coding' or (agent_type == 'auto' and any(k in task_description.lower() for k in ['code', 'program', 'debug', 'write', 'script'])):
            agent = get_coding_agent()
            agent_name = "Coding Agent"
        elif agent_type == 'planner' or (agent_type == 'auto' and any(k in task_description.lower() for k in ['plan', 'organize', 'schedule', 'breakdown', 'workflow'])):
            agent = get_planner_agent()
            agent_name = "Planner Agent"
        else:
            agent = get_planner_agent()
            agent_name = "Planner Agent"
        
        if not agent:
            raise Exception(f"Failed to initialize {agent_name}")
        
        result = agent.process_task(task_description)
        
        final_output = ""
        
        # Handle different result types
        if isinstance(result, dict):
            # Try to extract from common keys
            if 'output' in result:
                final_output = result['output']
            elif 'result' in result:
                final_output = result['result']
            elif 'response' in result:
                final_output = result['response']
            elif 'text' in result:
                final_output = result['text']
            elif 'content' in result:
                final_output = result['content']
            else:
                try:
                    final_output = json.dumps(result, indent=2, default=str)
                except:
                    final_output = str(result)
        elif hasattr(result, 'content'):
            final_output = result.content
        elif hasattr(result, 'text'):
            final_output = result.text
        else:
            final_output = str(result)
        
        final_output = str(final_output)
        
        task.status = 'completed'
        task.result = final_output[:1000]  
        task.completed_at = datetime.utcnow()
        db.session.commit()
        
        conversation = Conversation(
            agent_id=agent.agent_id,
            user_message=task_description,
            agent_response=final_output[:500] + '...' if len(final_output) > 500 else final_output
        )
        db.session.add(conversation)
        db.session.commit()
        
        return jsonify({
            "success": True,
            "task_id": task_id,
            "agent_used": agent_name,
            "agent_id": agent.agent_id,
            "result": final_output  
        })
        
    except Exception as e:
        print(f" Execute error: {e}")
        traceback.print_exc()
        
        if 'task' in locals():
            task.status = 'failed'
            task.result = str(e)
            db.session.commit()
        
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@main.route('/api/chat', methods=['POST', 'OPTIONS'])
def chat_with_agent():
    """Chat with specific agent"""
    try:
        if request.method == 'OPTIONS':
            return '', 200
            
        data = request.get_json()
        
        if not data or 'message' not in data or 'agent_id' not in data:
            return jsonify({
                "success": False,
                "error": "Message and agent_id are required"
            }), 400
        
        message = data['message']
        agent_id = data['agent_id']
        
        if agent_id == 'research':
            agent = get_research_agent()
        elif agent_id == 'coding':
            agent = get_coding_agent()
        elif agent_id == 'planner':
            agent = get_planner_agent()
        else:
            return jsonify({
                "success": False,
                "error": "Invalid agent_id. Use: research, coding, or planner"
            }), 400
        
        if not agent:
            return jsonify({
                "success": False,
                "error": f"Failed to initialize {agent_id} agent"
            }), 500
        
        response = agent.think(message)
        
        conversation = Conversation(
            agent_id=agent.agent_id,
            user_message=message,
            agent_response=response
        )
        db.session.add(conversation)
        db.session.commit()
        
        return jsonify({
            "success": True,
            "agent_id": agent_id,
            "agent_name": agent.agent_name,
            "response": response,
            "conversation_id": conversation.id,
            "timestamp": conversation.timestamp.isoformat()
        })
        
    except Exception as e:
        print(f" Chat error: {e}")
        traceback.print_exc()
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@main.route('/api/tasks', methods=['GET'])
def get_tasks():
    """Get task history"""
    try:
        limit = request.args.get('limit', 10, type=int)
        offset = request.args.get('offset', 0, type=int)
        
        tasks = Task.query.order_by(Task.created_at.desc()).limit(limit).offset(offset).all()
        
        return jsonify({
            "success": True,
            "tasks": [task.to_dict() for task in tasks],
            "total": Task.query.count(),
            "limit": limit,
            "offset": offset
        })
        
    except Exception as e:
        print(f" Tasks error: {e}")
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@main.route('/api/conversations', methods=['GET'])
def get_conversations():
    """Get conversation history"""
    try:
        agent_id = request.args.get('agent_id')
        limit = request.args.get('limit', 20, type=int)
        
        query = Conversation.query
        
        if agent_id:
            query = query.filter_by(agent_id=agent_id)
        
        conversations = query.order_by(Conversation.timestamp.desc()).limit(limit).all()
        
        return jsonify({
            "success": True,
            "conversations": [conv.to_dict() for conv in conversations],
            "count": len(conversations),
            "agent_id": agent_id or "all"
        })
        
    except Exception as e:
        print(f" Conversations error: {e}")
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@main.route('/api/debug', methods=['GET'])
def debug_info():
    """Debug information endpoint"""
    debug_data = {
        "timestamp": datetime.utcnow().isoformat(),
        "database": {},
        "agents": {},
        "environment": {}
    }
    
    # Database info
    try:
        debug_data["database"]["url"] = str(db.engine.url)
        debug_data["database"]["tables"] = []
        inspector = inspect(db.engine)
        debug_data["database"]["tables"] = inspector.get_table_names()
        debug_data["database"]["status"] = "connected"
    except Exception as e:
        debug_data["database"]["status"] = "error"
        debug_data["database"]["error"] = str(e)
    
    agents_to_check = {
        "research": get_research_agent,
        "coding": get_coding_agent,
        "planner": get_planner_agent
    }
    
    for agent_name, agent_func in agents_to_check.items():
        try:
            agent = agent_func()
            if agent:
                debug_data["agents"][agent_name] = {
                    "status": "initialized",
                    "tools": len(agent.tools) if hasattr(agent, 'tools') else 0,
                    "memory": len(agent.memory_manager.memories) if hasattr(agent, 'memory_manager') else 0
                }
            else:
                debug_data["agents"][agent_name] = {"status": "failed"}
        except Exception as e:
            debug_data["agents"][agent_name] = {
                "status": "error",
                "error": str(e)
            }
    
    return jsonify(debug_data)

@main.route('/api/test-execute', methods=['POST'])
def test_execute():
    """Simple test endpoint without agents"""
    try:
        data = request.get_json()
        return jsonify({
            "success": True,
            "message": "Test successful",
            "received": data
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@main.route('/api/upload', methods=['POST', 'OPTIONS'])
def upload_file():
    """Upload file endpoint"""
    try:
        if request.method == 'OPTIONS':
            return '', 200
            
        if 'file' not in request.files:
            return jsonify({
                "success": False,
                "error": "No file part"
            }), 400
        
        file = request.files['file']
        agent_id = request.form.get('agent_id', 'research')
        
        if file.filename == '':
            return jsonify({
                "success": False,
                "error": "No selected file"
            }), 400
        
        if file and allowed_file(file.filename):
            if not os.path.exists(UPLOAD_FOLDER):
                os.makedirs(UPLOAD_FOLDER)
            
            filename = secure_filename(file.filename)
            filepath = os.path.join(UPLOAD_FOLDER, filename)
            file.save(filepath)
            
            file_size = os.path.getsize(filepath)
            file_type = filename.rsplit('.', 1)[1].lower()
            
            file_content = ""
            if file_type in ['txt', 'py', 'js', 'java', 'cpp', 'html', 'css']:
                with open(filepath, 'r', encoding='utf-8') as f:
                    file_content = f.read()
            elif file_type in ['jpg', 'jpeg', 'png', 'gif']:
                with open(filepath, "rb") as image_file:
                    file_bytes = image_file.read()
                    encoded_string = base64.b64encode(file_bytes).decode('utf-8')
                    file_content = f"data:image/{file_type};base64,{encoded_string}"
                    print(f" Image converted to Base64 (Length: {len(file_content)})")
                
                # Image captioning via Hugging Face
                if HF_API_KEY:
                    try:
                        API_URL = "https://api-inference.huggingface.co/models/nlpconnect/vit-gpt2-image-captioning"
                        headers = {"Authorization": f"Bearer {HF_API_KEY}"}
                        response = requests.post(API_URL, headers=headers, data=file_bytes)
                        if response.status_code == 200:
                            hf_result = response.json()
                            print(f" Hugging Face Image Analysis: {hf_result}")
                            file_content += f"\n\n[Hugging Face Analysis: {hf_result}]"
                    except Exception as hf_err:
                        print(f" Hugging Face Error: {hf_err}")
         
            if agent_id == 'research':
                agent = get_research_agent()
            elif agent_id == 'coding':
                agent = get_coding_agent()
            else:
                agent = get_planner_agent()
            
            if not agent:
                return jsonify({
                    "success": False,
                    "error": f"Failed to initialize {agent_id} agent"
                }), 500
            
            result = agent.process_file(filepath, filename, file_type, file_content)
            
            return jsonify({
                "success": True,
                "message": f"File {filename} uploaded successfully",
                "filename": filename,
                "size": file_size,
                "type": file_type,
                "agent_used": agent_id,
                "result": result
            })
        else:
            return jsonify({
                "success": False,
                "error": "File type not allowed. Allowed types: " + ', '.join(ALLOWED_EXTENSIONS)
            }), 400
            
    except Exception as e:
        print(f" Upload error: {e}")
        traceback.print_exc()
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


@main.route('/api/voice/start', methods=['POST'])
def start_voice():
    """Start voice interaction"""
    global voice_thread, voice_active, voice_stop_event
    
    if voice_active:
        return jsonify({"success": False, "error": "Voice already active"})
    
    voice_active = True
    voice_stop_event = threading.Event()
    
    def voice_callback(text):
        """Handle voice input"""
        from app import create_app
        app = create_app()
        with app.app_context():
            agent_id = 'research'  
            agent = get_research_agent()
            response = agent.think(text)
            voice_handler.speak(response)
    
    voice_thread = threading.Thread(
        target=voice_handler.listen_continuously,
        args=(voice_callback, voice_stop_event)
    )
    voice_thread.daemon = True
    voice_thread.start()
    
    return jsonify({
        "success": True,
        "message": "Voice interaction started"
    })

@main.route('/api/voice/stop', methods=['POST'])
def stop_voice():
    """Stop voice interaction"""
    global voice_active, voice_thread, voice_stop_event
    
    voice_active = False
    
    if voice_stop_event:
        voice_stop_event.set()
    
    if voice_thread:
        voice_thread.join(timeout=2)
        voice_thread = None
        voice_stop_event = None
    
    return jsonify({
        "success": True,
        "message": "Voice interaction stopped"
    })

@main.route('/api/voice/speak', methods=['POST'])
def speak():
    """Make agent speak"""
    data = request.get_json()
    text = data.get('text', '')
    
    if not text:
        return jsonify({"success": False, "error": "No text provided"})
    
    voice_handler.speak(text)
    
    return jsonify({
        "success": True,
        "message": "Speaking"
    })


@main.route('/api/task/background', methods=['POST'])
def create_background_task():
    """Create background task"""
    data = request.get_json()
    
    agent_type = data.get('agent_type', 'research')
    task_description = data.get('task', '')
    
    if not task_description:
        return jsonify({"success": False, "error": "No task description"})
    
    task_id = task_manager.create_task(agent_type, task_description)
    
    return jsonify({
        "success": True,
        "task_id": task_id,
        "message": "Task queued for background processing"
    })

@main.route('/api/task/status/<task_id>', methods=['GET'])
def get_task_status(task_id):
    """Get background task status"""
    status = task_manager.get_task_status(task_id)
    
    return jsonify({
        "success": True,
        "task": status
    })


@main.route('/api/generate-image', methods=['POST', 'OPTIONS'])
def generate_image():
    """Generate Image using Hugging Face"""
    if request.method == 'OPTIONS':
        return '', 200
        
    try:
        data = request.get_json()
        prompt = data.get('prompt', '')
        
        if not prompt:
            return jsonify({"success": False, "error": "Prompt is required"}), 400
            
        if not HF_API_KEY:
            return jsonify({"success": False, "error": "Hugging Face API key is missing in .env"}), 500

        # Stable diffusion model for text-to-image
        API_URL =  "https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell"
        headers = {"Authorization": f"Bearer {HF_API_KEY}"}
        
        response = requests.post(API_URL, headers=headers, json={"inputs": prompt})
        
        if response.status_code == 200:
            img_base64 = base64.b64encode(response.content).decode('utf-8')
            return jsonify({
                "success": True, 
                "image": f"data:image/jpeg;base64,{img_base64}",
                "message": "Image generated successfully"
            })
        else:
            return jsonify({"success": False, "error": f"HF Error: {response.text}"}), response.status_code

    except Exception as e:
        print(f" Image generation error: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


@main.route('/api/generate-music', methods=['POST', 'OPTIONS'])
def generate_music():
    """Generate Music using Hugging Face"""
    if request.method == 'OPTIONS':
        return '', 200
        
    try:
        data = request.get_json()
        prompt = data.get('prompt', '')
        
        if not prompt:
            return jsonify({"success": False, "error": "Prompt is required"}), 400
            
        if not HF_API_KEY:
            return jsonify({"success": False, "error": "Hugging Face API key is missing in .env"}), 500

        # MusicGen model for text-to-music
        API_URL = "https://api-inference.huggingface.co/models/facebook/musicgen-small"
        headers = {"Authorization": f"Bearer {HF_API_KEY}"}
        
        response = requests.post(API_URL, headers=headers, json={"inputs": prompt})
        
        if response.status_code == 200:
            audio_base64 = base64.b64encode(response.content).decode('utf-8')
            return jsonify({
                "success": True, 
                "audio": f"data:audio/wav;base64,{audio_base64}",
                "message": "Music generated successfully"
            })
        else:
            return jsonify({"success": False, "error": f"HF Error: {response.text}"}), response.status_code

    except Exception as e:
        print(f" Music generation error: {e}")
        return jsonify({"success": False, "error": str(e)}), 500