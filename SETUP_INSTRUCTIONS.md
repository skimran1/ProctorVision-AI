# ProctorVision-AI Setup Instructions

## Quick Start Guide

### 1. Prerequisites
- Node.js (v16+)
- Python (v3.8+)
- MongoDB (local or Atlas)

### 2. MongoDB Setup

#### Option A: Local MongoDB
1. Install MongoDB from https://www.mongodb.com/try/download/community
2. Start MongoDB service:
   ```bash
   # Windows
   net start MongoDB
   
   # Or run manually:
   mongod
   ```

#### Option B: MongoDB Atlas (Cloud)
1. Create free account at https://www.mongodb.com/cloud/atlas
2. Create a cluster
3. Get connection string
4. Update `backend/.env` with your connection string

### 3. Initialize Database

Run the initialization script to create all collections:

```bash
cd backend
npm run init-db
```

This will:
- Connect to MongoDB
- Create all required collections (users, admins, employees, tests, groups, notifications, questionbanks)
- Create default admin account:
  - Email: `admin@proctorvision.com`
  - Password: `admin123`

### 4. Configure Environment Variables

Edit `backend/.env` file:

```env
MONGO_URI=mongodb://localhost:27017/proctorvision
PORT=5001
```

### 5. Start All Services

#### Terminal 1 - Backend Server
```bash
cd backend
npm start
```
Should run on: http://localhost:5001

#### Terminal 2 - Frontend
```bash
npm run dev
```
Should run on: http://localhost:5173

#### Terminal 3 - Python AI Service
```bash
cd python_service
python app.py
```
Should run on: http://localhost:5002

### 6. Access the Application

- Frontend: http://localhost:5173
- Admin Login: http://localhost:5173/admin-login
  - Email: `admin@proctorvision.com`
  - Password: `admin123`

## Collections Created Automatically

The following MongoDB collections will be created when you first use them:

1. **users** - User accounts (HR, Employee, Candidate)
2. **admins** - Admin accounts
3. **employees** - Employee profiles
4. **tests** - Test assignments and results
5. **groups** - Employee groups
6. **notifications** - System notifications
7. **questionbanks** - Question bank storage

**Note:** Collections are created automatically when you save the first document. The `init-db` script ensures they exist even if empty.

## Troubleshooting

### MongoDB Connection Issues
- Make sure MongoDB is running: `mongod` or check service status
- Verify connection string in `backend/.env`
- Check firewall settings if using remote MongoDB

### Port Already in Use
- Change PORT in `backend/.env` if 5001 is taken
- Update `src/config.js` if you change backend port

### Python Service Issues
- Install Python dependencies: `pip install -r python_service/requirements.txt`
- Make sure OpenCV is installed: `pip install opencv-python`

## Default Credentials

After running `npm run init-db`:
- **Admin Email:** admin@proctorvision.com
- **Admin Password:** admin123

**⚠️ Change these credentials in production!**
