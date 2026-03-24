import math
import re

class CalculatorTool:
    
    def calculate(self, expression):
        try:
            # Safety check - just allowed characters
            allowed_chars = set("0123456789+-*/(). ")
            
            if any(char not in allowed_chars for char in expression):
                return "Error: Only basic arithmetic operations allowed"
            
            # Dangerous functions block 
            dangerous_patterns = [
                r'import\s+',
                r'__\w+__',
                r'eval\s*\(',
                r'exec\s*\(',
                r'open\s*\(',
            ]
            
            for pattern in dangerous_patterns:
                if re.search(pattern, expression, re.IGNORECASE):
                    return "Error: Potentially dangerous operation detected"
            
            # Expression evaluate safely
            result = eval(expression, {"__builtins__": {}}, {
                'abs': abs,
                'round': round,
                'min': min,
                'max': max,
                'sum': sum,
                'math': math
            })
            
            return f"Result: {result}"
            
        except Exception as e:
            return f"Calculation error: {str(e)}"
    
    def advanced_calculate(self, operation, *args):
        """Advanced calculations"""
        try:
            if operation == "add":
                return sum(args)
            elif operation == "multiply":
                result = 1
                for num in args:
                    result *= num
                return result
            elif operation == "average":
                return sum(args) / len(args)
            elif operation == "percentage":
                if len(args) != 2:
                    return "Percentage requires 2 numbers"
                return (args[0] / args[1]) * 100
            else:
                return f"Unknown operation: {operation}"
        except Exception as e:
            return f"Advanced calculation error: {str(e)}"