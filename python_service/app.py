from flask import Flask, request, jsonify
from flask_cors import CORS
import cv2
import numpy as np
import base64
import os

app = Flask(__name__)
CORS(app)

# Load Haar Cascade
face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')

@app.route('/process_frame', methods=['POST'])
def process_frame():
    try:
        data = request.json
        image_data = data['image']
        
        # Decode base64 image
        if ',' in image_data:
            encoded_data = image_data.split(',')[1]
        else:
            encoded_data = image_data
            
        nparr = np.frombuffer(base64.b64decode(encoded_data), np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if img is None:
            return jsonify({'status': 'ERROR', 'message': 'Failed to decode image'}), 400

        # Convert to grayscale for Haar Cascade
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        
        # Detect Face
        faces = face_cascade.detectMultiScale(gray, 1.1, 4)

        if len(faces) == 0:
            return jsonify({'status': 'NO_FACE', 'message': 'No face detected'})
        elif len(faces) > 1:
            return jsonify({'status': 'MULTIPLE_FACES', 'message': 'Multiple faces detected'})
        else:
            return jsonify({'status': 'FACE_DETECTED', 'message': 'Face detected'})

    except Exception as e:
        print(f"Error: {e}")
        return jsonify({'status': 'ERROR', 'message': str(e)}), 500

if __name__ == '__main__':
    app.run(port=5002, debug=True)
