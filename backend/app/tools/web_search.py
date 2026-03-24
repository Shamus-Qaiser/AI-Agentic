import requests
import os
from app.config import config 
class WebSearchTool:
    
    def __init__(self):
        self.api_key = config.SERPAPI_API_KEY
        
        if not self.api_key:
            print(" SERPAPI_API_KEY not found. Web search will not work.")
    
    def search(self, query, num_results=5):
        """Google search karo"""
        if not self.api_key:
            return [{
                "title": "SERPAPI Key Missing",
                "snippet": "Please add SERPAPI_API_KEY to .env file for web search functionality.",
                "link": "#"
            }]
        
        try:
            url = "https://serpapi.com/search"
            params = {
                "q": query,
                "api_key": self.api_key,
                "num": num_results,
                "engine": "google"
            }
            
            response = requests.get(url, params=params, timeout=10)
            data = response.json()
            
            results = []
            if "organic_results" in data:
                for item in data["organic_results"][:num_results]:
                    results.append({
                        "title": item.get("title", "No title"),
                        "snippet": item.get("snippet", "No description"),
                        "link": item.get("link", "#"),
                        "position": item.get("position", 0)
                    })
            
            return results
            
        except Exception as e:
            print(f"Search error: {e}")
            return [{
                "title": "Search Error",
                "snippet": f"Failed to search: {str(e)}",
                "link": "#"
            }]
    
    def search_and_summarize(self, query):
        results = self.search(query, num_results=3)
        
        if not results:
            return "No results found."
        
        # Simple summary 
        summary = f"Search results for '{query}':\n\n"
        
        for i, result in enumerate(results, 1):
            summary += f"{i}. {result['title']}\n"
            summary += f"   {result['snippet'][:150]}...\n"
            summary += f"   Source: {result['link']}\n\n"
        
        return summary