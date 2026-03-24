from app import create_app
import os

# Flask app created
app = create_app()

if __name__ == '__main__':
    # Development server run
    port = int(os.environ.get('PORT', 5000))
    
    print(" Starting AI Agentic Platform...")
    print(f" Backend URL: http://localhost:{port}")
    print(f" API Documentation: http://localhost:{port}/api")
    print(" Available Agents: Research, Coding, Planner")
    print(" Press Ctrl+C to stop the server")
    
    app.run(
        host='0.0.0.0',
        port=port,
        debug=False,
        threaded=True
    )