# Troubleshooting "Failed to fetch" Error

## Problem
The frontend cannot connect to the backend API at `http://localhost:5001`

## Solution Steps

### Step 1: Check MongoDB is Running

**Test MongoDB connection:**
```powershell
Test-NetConnection -ComputerName localhost -Port 27017
```

**If MongoDB is not running:**

**Option A: Start Local MongoDB**
```powershell
# Check if MongoDB service exists
Get-Service MongoDB

# Start MongoDB service
Start-Service MongoDB

# Or start manually
mongod --dbpath "C:\data\db"
```

**Option B: Use MongoDB Atlas (Cloud)**
1. Go to https://www.mongodb.com/cloud/atlas
2. Create free cluster
3. Get connection string
4. Update `backend/.env`:
   ```
   MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/proctorvision
   ```

### Step 2: Initialize Database (First Time Only)

```bash
cd backend
npm run init-db
```

### Step 3: Start Backend Server

Open a new terminal and run:
```bash
cd backend
npm start
```

You should see:
```
MongoDB Connected
Server running on port 5001
```

### Step 4: Verify Backend is Running

```powershell
Test-NetConnection -ComputerName localhost -Port 5001
```

Should return `True`

### Step 5: Start Frontend (if not already running)

```bash
npm run dev
```

### Step 6: Start Python Service (for AI features)

```bash
cd python_service
python app.py
```

## Quick Start All Services

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

**Terminal 3 - Python AI Service:**
```bash
cd python_service
python app.py
```

## Common Issues

### Issue: "MongoDB connection failed"
- **Solution:** Make sure MongoDB is running or use MongoDB Atlas

### Issue: "Port 5001 already in use"
- **Solution:** Change PORT in `backend/.env` or kill the process using port 5001

### Issue: "Cannot find module"
- **Solution:** Run `npm install` in backend folder

### Issue: CORS errors
- **Solution:** Backend already has CORS enabled, but make sure backend is running

## Verify Everything is Working

1. Backend: http://localhost:5001/api/tests (should return JSON or empty array)
2. Frontend: http://localhost:5173 (should show login page)
3. Python: http://localhost:5002 (should return Flask welcome or error)
