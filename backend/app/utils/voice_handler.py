import pyttsx3
import speech_recognition as sr
import threading
import queue
import time
import os
from datetime import datetime

class VoiceHandler:
    """
    Handles voice input/output for agents using pyttsx3 for TTS
    Thread-safe with queue for multiple speak requests
    FIXED: Multiple requests handling with lock and delay
    """
    
    def __init__(self):
        self.recognizer = sr.Recognizer()
        self.microphone = sr.Microphone()
        self.speak_queue = queue.Queue()
        self.speaking = False
        self.voice_thread = None
        self.engine_lock = threading.Lock()  
        
        try:
            self.tts_engine = pyttsx3.init()
            self.tts_engine.setProperty('rate', 150) 
            self.tts_engine.setProperty('volume', 0.9)  
            
            voices = self.tts_engine.getProperty('voices')
            if voices:
                if len(voices) > 1:
                    self.tts_engine.setProperty('voice', voices[1].id)
                else:
                    self.tts_engine.setProperty('voice', voices[0].id)
            
            self.start_speaker_thread()
            
            print(" VoiceHandler initialized with pyttsx3 (thread-safe)")
        except Exception as e:
            print(f" Warning: Could not initialize TTS engine: {e}")
            self.tts_engine = None
    
    def start_speaker_thread(self):
        """Start background thread to process speak queue"""
        def speaker_worker():
            while True:
                try:
                    text = self.speak_queue.get(timeout=1)
                    if text is None: 
                        break
                    
                    
                    with self.engine_lock:
                        self._speak_sync(text)
                        time.sleep(0.5)  
                        
                except queue.Empty:
                    continue
                except Exception as e:
                    print(f" Speaker thread error: {e}")
        
        self.voice_thread = threading.Thread(target=speaker_worker, daemon=True)
        self.voice_thread.start()
    
    def _speak_sync(self, text):
        """Synchronous speak (internal use only)"""
        if not self.tts_engine:
            return False
        try:
            print(f"🗣️ Speaking: {text[:100]}...")
            self.tts_engine.say(text)
            self.tts_engine.runAndWait()
            return True
        except Exception as e:
            print(f" TTS error: {e}")
            return False
    
    def speak(self, text):
        """Thread-safe speak - adds to queue"""
        if not self.tts_engine:
            return False
        self.speak_queue.put(text)
        return True
    
    def listen(self, timeout=5):
        """Listen for voice input"""
        with self.microphone as source:
            print(" Listening...")
            self.recognizer.adjust_for_ambient_noise(source)
            try:
                audio = self.recognizer.listen(source, timeout=timeout)
                text = self.recognizer.recognize_google(audio)
                print(f" Recognized: {text}")
                return text
            except sr.WaitTimeoutError:
                return None
            except sr.UnknownValueError:
                return "Could not understand audio"
            except sr.RequestError as e:
                return f"Speech recognition service error: {e}"
            except Exception as e:
                return f"Error: {str(e)}"
    
    def listen_continuously(self, callback, stop_event):
        """Listen continuously and call callback"""
        with self.microphone as source:
            self.recognizer.adjust_for_ambient_noise(source)
            
            while not stop_event.is_set():
                try:
                    audio = self.recognizer.listen(source, timeout=1)
                    text = self.recognizer.recognize_google(audio)
                    callback(text)
                except sr.WaitTimeoutError:
                    continue
                except sr.UnknownValueError:
                    continue
                except sr.RequestError as e:
                    print(f"Speech recognition error: {e}")
                    continue
                except Exception as e:
                    print(f"Voice error: {e}")
                    continue
    
    def change_voice(self, voice_gender='female'):
        """Change TTS voice (male/female)"""
        if not self.tts_engine:
            return False
        
        voices = self.tts_engine.getProperty('voices')
        if not voices:
            return False
        
        if voice_gender.lower() == 'female' and len(voices) > 1:
            self.tts_engine.setProperty('voice', voices[1].id)
        else:
            self.tts_engine.setProperty('voice', voices[0].id)
        
        return True
    
    def adjust_speed(self, speed):
        """Adjust speech speed (words per minute)"""
        if self.tts_engine:
            self.tts_engine.setProperty('rate', speed)
            return True
        return False
    
    def adjust_volume(self, volume):
        """Adjust volume (0.0 to 1.0)"""
        if self.tts_engine:
            self.tts_engine.setProperty('volume', max(0.0, min(1.0, volume)))
            return True
        return False
    
    def stop(self):
        """Stop the speaker thread gracefully"""
        if self.speak_queue:
            self.speak_queue.put(None) 
        if self.voice_thread:
            self.voice_thread.join(timeout=2)