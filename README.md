# ProctorVision-AI

ProctorVision-AI is a comprehensive proctoring solution that leverages Artificial Intelligence to monitor assessments. The project is composed of three main components: a React frontend, a Node.js/Express backend, and a Python-based AI service for computer vision tasks.

## Project Structure

- **root**: Frontend application (React + Vite)
- **backend**: REST API and database connectivity (Node.js + Express)
- **python_service**: AI/ML processing service (Python + Flask + OpenCV)

## Prerequisites

Ensure you have the following installed on your system:
- [Node.js](https://nodejs.org/) (v16+ recommended)
- [Python](https://www.python.org/) (v3.8+ recommended)
- [npm](https://www.npmjs.com/) (usually comes with Node.js)

## Setup and Installation

### 1. Frontend Setup (React + Vite)

The frontend is located in the root directory.

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```
The application will typically run on `http://localhost:5173`.

### 2. Backend Setup (Node.js)

The backend handles API requests and database interactions.

```bash
# Navigate to the backend directory
cd backend

# Install dependencies
npm install

# Start the backend server
npm start
```
The backend server runs on `http://localhost:5000` (or the port defined in your environment).

### 3. AI Service Setup (Python)

The Python service handles real-time image processing and face detection.

```bash
# Navigate to the python_service directory
cd python_service

# Install required Python packages
pip install -r requirements.txt

# Start the Flask application
python app.py
```
The Python service runs on `http://localhost:5002`.

## Dependencies & Technologies

### Frontend
- **Framework**: React (Vite)
- **Styling**: CSS / Tailwind (if configured)
- **Routing**: React Router DOM (v6)
- **Icons**: Lucide React

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database driver**: Mongoose (MongoDB)
- **AI Integration**: @google/generative-ai
- **Utilities**: Dotenv, Cors, Multer, Bcryptjs

### AI Service
- **Framework**: Flask
- **Computer Vision**: OpenCV (opencv-python)
- **Math**: NumPy
- **CORS**: Flask-CORS

## Notes

- Make sure all three services are running simultaneously for the full application to function correctly.
- Check `.env` files in `backend` if you encounter connection issues (create one if missing, following any `.env.example`).
