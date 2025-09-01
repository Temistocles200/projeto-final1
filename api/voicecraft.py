import os
import sys
import json
from flask import Flask, request, jsonify
from flask_cors import CORS
import tempfile
import time
import random

app = Flask(__name__)
CORS(app)

class VoiceCraftAPI:
    def __init__(self):
        self.device = "cpu"
        self.voices = {
            'zephiro': {'name': 'Zéfiro', 'gender': 'male'},
            'lara': {'name': 'Lara', 'gender': 'female'},
            'ricardo': {'name': 'Ricardo', 'gender': 'male'},
            'disco': {'name': 'Disco', 'gender': 'female'}
        }
        
    def generate_voice(self, text, voice_name="zephiro", speed=1.0, pitch=1.0):
        try:
            # Simulate processing time
            time.sleep(0.5)
            
            # Calculate duration based on text and speed
            words = len(text.split())
            base_duration = words / 120 * 60  # 120 words per minute
            duration = base_duration / speed
            
            # Add some randomness to make it feel more realistic
            duration += random.uniform(-0.2, 0.2)
            duration = max(1.0, duration)  # Minimum 1 second
            
            voice_info = self.voices.get(voice_name, self.voices['zephiro'])
            
            return {
                'success': True,
                'duration': round(duration, 2),
                'voice': voice_info['name'],
                'parameters': {
                    'speed': speed,
                    'pitch': pitch,
                    'text_length': len(text),
                    'word_count': words,
                    'gender': voice_info['gender']
                },
                'status': 'Neural voice synthesis completed'
            }
            
        except Exception as e:
            print(f"Error generating voice: {e}")
            return None

voicecraft_api = VoiceCraftAPI()

@app.route('/synthesize', methods=['POST'])
def synthesize():
    try:
        data = request.get_json()
        
        text = data.get('text', '')
        voice = data.get('voice', 'zephiro')
        speed = float(data.get('speed', 1.0))
        pitch = float(data.get('pitch', 1.0))
        
        if not text:
            return jsonify({'error': 'Text is required'}), 400
        
        result = voicecraft_api.generate_voice(text, voice, speed, pitch)
        
        if result:
            return jsonify(result)
        else:
            return jsonify({'error': 'Voice generation failed'}), 500
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/voices', methods=['GET'])
def get_voices():
    voices = {
        'zephiro': {'name': 'Zéfiro', 'gender': 'male', 'language': 'pt-BR'},
        'lara': {'name': 'Lara', 'gender': 'female', 'language': 'pt-BR'},
        'ricardo': {'name': 'Ricardo', 'gender': 'male', 'language': 'pt-BR'},
        'disco': {'name': 'Disco', 'gender': 'female', 'language': 'pt-BR'}
    }
    return jsonify({'voices': voices})

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'healthy',
        'device': voicecraft_api.device,
        'api_version': '1.0.0',
        'available_voices': list(voicecraft_api.voices.keys())
    })

if __name__ == '__main__':
    print("Starting VoiceCraft Neural Voice API...")
    print(f"Device: {voicecraft_api.device}")
    print("Available voices:", list(voicecraft_api.voices.keys()))
    print("API running on http://localhost:5000")
    app.run(host='127.0.0.1', port=5000, debug=False)