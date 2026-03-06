from flask import Flask, request, jsonify
from flask_cors import CORS
import cv2
import numpy as np
import base64
import os
import hashlib

app = Flask(__name__)
CORS(app)

# Load Haar Cascade
face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')

# Store reference faces (in production, use a database)
reference_faces = {}

def calculate_face_hash(face_roi):
    """Calculate a simple hash of face features for comparison"""
    # Resize to standard size for comparison
    face_resized = cv2.resize(face_roi, (100, 100))
    # Convert to grayscale if needed
    if len(face_resized.shape) == 3:
        face_resized = cv2.cvtColor(face_resized, cv2.COLOR_BGR2GRAY)
    # Calculate histogram as feature vector
    hist = cv2.calcHist([face_resized], [0], None, [256], [0, 256])
    # Normalize
    hist = hist.flatten() / hist.sum()
    # Return hash of histogram
    return hashlib.md5(hist.tobytes()).hexdigest()

def compare_faces(face1_hash, face2_hash):
    """Simple comparison - in production use face recognition library"""
    # For now, return True if hashes are similar (within threshold)
    # This is a simplified version - use face_recognition library for production
    return face1_hash == face2_hash

@app.route('/register_face', methods=['POST'])
def register_face():
    """Register reference face for a test session"""
    try:
        data = request.json
        test_id = data.get('testId')
        image_data = data['image']
        
        if ',' in image_data:
            encoded_data = image_data.split(',')[1]
        else:
            encoded_data = image_data
            
        nparr = np.frombuffer(base64.b64decode(encoded_data), np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if img is None:
            return jsonify({'status': 'ERROR', 'message': 'Failed to decode image'}), 400

        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        faces = face_cascade.detectMultiScale(gray, 1.1, 4)

        if len(faces) == 0:
            return jsonify({'status': 'NO_FACE', 'message': 'No face detected for registration'}), 400
        elif len(faces) > 1:
            return jsonify({'status': 'MULTIPLE_FACES', 'message': 'Multiple faces detected'}), 400
        
        # Extract face and calculate hash
        x, y, w, h = faces[0]
        face_roi = gray[y:y+h, x:x+w]
        face_hash = calculate_face_hash(face_roi)
        
        # Store reference
        reference_faces[test_id] = face_hash
        
        return jsonify({'status': 'SUCCESS', 'message': 'Face registered successfully'})

    except Exception as e:
        print(f"Error: {e}")
        return jsonify({'status': 'ERROR', 'message': str(e)}), 500

@app.route('/process_frame', methods=['POST'])
def process_frame():
    try:
        data = request.json
        image_data = data['image']
        test_id = data.get('testId')
        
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
            # Face detected - check if we have a reference to compare
            result = {'status': 'FACE_DETECTED', 'message': 'Face detected'}
            
            if test_id and test_id in reference_faces:
                # Compare with reference
                x, y, w, h = faces[0]
                face_roi = gray[y:y+h, x:x+w]
                current_hash = calculate_face_hash(face_roi)
                reference_hash = reference_faces[test_id]
                
                if not compare_faces(reference_hash, current_hash):
                    result['status'] = 'FACE_MISMATCH'
                    result['message'] = 'Face does not match registered face'
                else:
                    result['message'] = 'Face matches registered face'
            
            return jsonify(result)

    except Exception as e:
        print(f"Error: {e}")
        return jsonify({'status': 'ERROR', 'message': str(e)}), 500

if __name__ == '__main__':
    app.run(port=5002, debug=True)
