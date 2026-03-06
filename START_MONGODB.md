# How to Start MongoDB and Create Collections

## Step 1: Start MongoDB

### If MongoDB is installed locally:

**Windows:**
```powershell
# Check if MongoDB service is running
Get-Service MongoDB

# Start MongoDB service
Start-Service MongoDB

# Or start manually
mongod --dbpath "C:\data\db"
```

**If MongoDB is not installed:**
1. Download from: https://www.mongodb.com/try/download/community
2. Install MongoDB Community Server
3. Start the service

### Or Use MongoDB Atlas (Cloud - Recommended for Quick Start):

1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up for free account
3. Create a free cluster
4. Get your connection string
5. Update `backend/.env`:
   ```
   MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/proctorvision
   ```

## Step 2: Create Collections

Once MongoDB is running, run:

```bash
cd backend
npm run init-db
```

This will:
- ✅ Create all collections automatically
- ✅ Create default admin account
- ✅ Verify database connection

## Step 3: Start the Application

After collections are created, start all services:

```bash
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend  
npm run dev

# Terminal 3 - Python Service
cd python_service
python app.py
```

## Collections That Will Be Created:

1. **users** - User accounts
2. **admins** - Admin accounts  
3. **employees** - Employee profiles
4. **tests** - Test assignments
5. **groups** - Employee groups
6. **notifications** - Notifications
7. **questionbanks** - Question banks

**Note:** Collections are created automatically when you save data, but the init script ensures they exist.
