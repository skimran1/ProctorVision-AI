const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env"), override: true });
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const multer = require("multer");
const fs = require("fs");

const User = require("./models/User");
const Admin = require("./models/Admin");
const Employee = require("./models/Employee");
const Test = require("./models/Test");
const Group = require("./models/Group");
const Notification = require('./models/Notification');
const QuestionBank = require('./models/QuestionBank');
const { generateTest } = require("./ai/geminiService");
const { sendEmail } = require('./services/emailService');
const { generateSecret, generateQRCode, verifyToken, generateBackupCodes } = require('./services/twoFactorService');

const createDefaultAdmin = require("./seedAdmin");
const { startScheduler } = require("./routes/scheduler");
const { initializeSocket } = require("./socket");

const app = express();
app.use(express.json());
app.use(cors());

const mongoUri = process.env.MONGO_URI;
mongoose.connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => {
        console.log("MongoDB Connected");
        createDefaultAdmin(); // Auto-create admin
        startScheduler(); // Start test scheduler
    })
    .catch(err => console.log(err));

// Register Endpoint
app.post("/api/register", async (req, res) => {
    try {
        const { email, password } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({ email, password: hashedPassword });
        await newUser.save();
        res.status(201).json({ message: "User created successfully" });
    } catch (error) {
        res.status(500).json({ error: "Error creating user" });
    }
});

// Login Endpoint
app.post("/api/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ error: "User not found" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

        res.json({ message: "Login successful", user: { email: user.email, role: user.role } });
    } catch (error) {
        res.status(500).json({ error: "Error logging in" });
    }
});

// Setup 2FA for Admin
app.post("/api/admin/setup-2fa", async (req, res) => {
    try {
        const { email } = req.body;
        const admin = await Admin.findOne({ email });
        if (!admin) return res.status(404).json({ error: "Admin not found" });

        const secret = generateSecret(email);
        admin.twoFactorSecret = secret.base32;
        await admin.save();

        const qrCodeUrl = await generateQRCode(secret);
        const backupCodes = generateBackupCodes();

        admin.backupCodes = backupCodes;
        await admin.save();

        res.json({
            secret: secret.base32,
            qrCode: qrCodeUrl,
            backupCodes: backupCodes
        });
    } catch (error) {
        res.status(500).json({ error: "Error setting up 2FA" });
    }
});

// Enable 2FA (after verifying token)
app.post("/api/admin/enable-2fa", async (req, res) => {
    try {
        const { email, token } = req.body;
        const admin = await Admin.findOne({ email });
        if (!admin || !admin.twoFactorSecret) return res.status(400).json({ error: "2FA not set up" });

        const isValid = verifyToken(admin.twoFactorSecret, token);
        if (!isValid) return res.status(400).json({ error: "Invalid token" });

        admin.twoFactorEnabled = true;
        await admin.save();

        res.json({ message: "2FA enabled successfully", backupCodes: admin.backupCodes });
    } catch (error) {
        res.status(500).json({ error: "Error enabling 2FA" });
    }
});

// Admin Login Endpoint (with 2FA)
app.post("/api/admin/login", async (req, res) => {
    try {
        const { email, password, twoFactorToken } = req.body;
        const admin = await Admin.findOne({ email });

        if (!admin) {
            return res.status(400).json({ error: "Admin not found" });
        }

        const isMatch = await bcrypt.compare(password, admin.password);
        if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

        // Check if 2FA is enabled
        if (admin.twoFactorEnabled) {
            if (!twoFactorToken) {
                return res.status(400).json({ error: "2FA token required", requires2FA: true });
            }

            // Verify token or backup code
            let isValid = false;
            if (admin.twoFactorSecret) {
                isValid = verifyToken(admin.twoFactorSecret, twoFactorToken);
            }

            // Check backup codes
            if (!isValid && admin.backupCodes && admin.backupCodes.includes(twoFactorToken)) {
                isValid = true;
                // Remove used backup code
                admin.backupCodes = admin.backupCodes.filter(code => code !== twoFactorToken);
                await admin.save();
            }

            if (!isValid) {
                return res.status(400).json({ error: "Invalid 2FA token" });
            }
        }

        res.json({ message: "Admin Login successful", admin: { email: admin.email } });
    } catch (error) {
        res.status(500).json({ error: "Error logging in" });
    }
});

// Create User Endpoint (for Admin)
app.post("/api/users", async (req, res) => {
    try {
        const { email, password, role } = req.body;
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ error: "User already exists" });

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({ email, password: hashedPassword, role: role || 'candidate' });
        await newUser.save();
        res.status(201).json({ message: "User created successfully" });
    } catch (error) {
        res.status(500).json({ error: "Error creating user" });
    }
});

// Multer Config for File Uploads
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, "uploads/"),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// Create Employee Endpoint
app.post("/api/employees", upload.single("profilePhoto"), async (req, res) => {
    try {
        const { fullName, email, phone, department, designation, roleType, joiningDate, workLocation, gender, address, emergencyName, emergencyNumber, employeeId } = req.body;

        if (await User.findOne({ email })) return res.status(400).json({ error: "User already exists" });
        if (await Employee.findOne({ employeeId })) return res.status(400).json({ error: "Employee ID already exists" });

        const tempPassword = "PV" + Math.floor(100000 + Math.random() * 900000);
        const hashedPassword = await bcrypt.hash(tempPassword, 10);

        const savedUser = await new User({ email, password: hashedPassword, role: 'employee' }).save();

        await new Employee({
            userId: savedUser._id,
            fullName, email, phone, employeeId, department, designation, roleType,
            joiningDate, workLocation, gender, address, systemRole: 'employee',
            emergencyContact: { name: emergencyName, number: emergencyNumber },
            profilePhoto: req.file ? req.file.path : null
        }).save();

        res.status(201).json({ message: "Employee created successfully", employeeId, tempPassword });
    } catch (error) {
        res.status(500).json({ error: "Error creating employee record" });
    }
});

// Get All Employees
app.get("/api/employees", async (req, res) => {
    try { res.json(await Employee.find()); }
    catch (error) { res.status(500).json({ error: "Error fetching employees" }); }
});

// Assign Test
// Assign Test (Single or Bulk)
app.post("/api/tests", async (req, res) => {
    try {
        const { employees, ...testDetails } = req.body;

        if (employees && Array.isArray(employees) && employees.length > 0) {
            // Bulk Assignment
            const tests = employees.map(emp => ({
                ...testDetails,
                employeeId: emp.employeeId,
                employeeName: emp.fullName,
                email: emp.email,
                phone: emp.phone
            }));
            const createdTests = await Test.insertMany(tests);

            // Create Notifications for Bulk
            const notifications = employees.map(emp => ({
                recipientId: emp.employeeId,
                message: `New Test Assigned: ${testDetails.topic}`,
                type: 'alert'
            }));
            await Notification.insertMany(notifications);

            // Send email notifications
            for (const emp of employees) {
                await sendEmail(emp.email, 'testAssigned', emp.fullName, testDetails.topic, createdTests[0]._id);
            }

            res.status(201).json({ message: `Successfully assigned test to ${employees.length} employees` });
        } else {
            // Single Assignment
            const newTest = new Test(req.body);
            await newTest.save();

            // Create Notification
            await new Notification({
                recipientId: req.body.employeeId,
                message: `New Test Assigned: ${req.body.topic}`,
                type: 'alert'
            }).save();

            // Send email notification
            await sendEmail(req.body.email, 'testAssigned', req.body.employeeName, req.body.topic, newTest._id);

            res.status(201).json({ message: "Test assigned successfully" });
        }
    } catch (error) {
        console.error("Assign Test Error:", error);
        res.status(500).json({ error: "Error assigning test" });
    }
});

// AI Test Generation
app.post("/api/tests/start", async (req, res) => {
    try {
        if (!process.env.GEMINI_API_KEY) return res.status(500).json({ error: "Gemini API Key missing." });
        const testData = await generateTest(req.body.topic, req.body.level, req.body.testType, req.body.totalMarks, req.body.passingMarks, req.body.numberOfQuestions);
        res.json(testData);
    } catch (error) {
        res.status(500).json({ error: "Failed to generate test." });
    }
});

// Upload Test Video
app.post("/api/tests/upload-video", upload.single("video"), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: "No video file uploaded" });
        const testId = req.body.testId;
        const videoType = req.body.videoType || 'webcam';
        const videoPath = req.file.path;
        
        const updateData = videoType === 'screen' 
            ? { screenRecordingPath: videoPath }
            : { videoRecordingPath: videoPath };
            
        await Test.findByIdAndUpdate(testId, updateData);
        res.json({ message: "Video uploaded successfully", videoPath, videoType });
    } catch (error) {
        res.status(500).json({ error: "Error uploading video" });
    }
});

// Submit Test
app.post("/api/tests/submit", async (req, res) => {
    try {
        const updatedTest = await Test.findByIdAndUpdate(req.body.testId, { status: 'Completed', obtainedMarks: req.body.obtainedMarks, proctoringLogs: req.body.proctoringLogs || [] }, { new: true });
        if (!updatedTest) return res.status(404).json({ error: "Test not found" });
        
        // Send completion email
        await sendEmail(updatedTest.email, 'testCompleted', updatedTest.employeeName, updatedTest.topic, updatedTest.obtainedMarks, updatedTest.totalMarks);
        
        res.json({ message: "Test submitted successfully", test: updatedTest });
    } catch (error) { res.status(500).json({ error: "Error submitting test" }); }
});

// Get Tests
app.get("/api/tests", async (req, res) => {
    try {
        const query = req.query.email ? { email: { $regex: new RegExp(`^${req.query.email}$`, 'i') } } : {};
        res.json(await Test.find(query).sort({ assignedDate: -1 }));
    } catch (error) { res.status(500).json({ error: "Error fetching tests" }); }
});

// Report Analytics
app.get("/api/reports/dashboard", async (req, res) => {
    try {
        const totalTests = await Test.countDocuments();
        const completedTests = await Test.countDocuments({ status: "Completed" });
        const pendingTests = await Test.countDocuments({ status: "Pending" });

        const completedTestsData = await Test.find({ status: "Completed" }, { obtainedMarks: 1, totalMarks: 1 });
        let totalObtained = 0, totalMax = 0;
        completedTestsData.forEach(t => { totalObtained += t.obtainedMarks || 0; totalMax += t.totalMarks || 100; });
        const avgScore = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100) : 0;

        const recentTestsPromise = Test.find().sort({ assignedDate: -1 }).limit(50).select("employeeId employeeName topic obtainedMarks totalMarks status assignedDate proctoringLogs");
        const pendingTestsDetailsPromise = Test.find({ status: "Pending" }).sort({ assignedDate: -1 }).select("employeeId employeeName topic obtainedMarks totalMarks status assignedDate proctoringLogs");

        const [recentTestsData, pendingTestsData] = await Promise.all([recentTestsPromise, pendingTestsDetailsPromise]);
        const testMap = new Map();
        pendingTestsData.forEach(test => testMap.set(test._id.toString(), test));
        recentTestsData.forEach(test => testMap.set(test._id.toString(), test));
        const recentTests = Array.from(testMap.values()).sort((a, b) => new Date(b.assignedDate) - new Date(a.assignedDate));

        res.json({ stats: { totalTests, completedTests, pendingTests, avgScore }, recentTests });
    } catch (error) { res.status(500).json({ error: "Error fetching analytics" }); }
});

// --- Group Management API ---

// Create Group
app.post("/api/groups", async (req, res) => {
    try {
        const { name, members } = req.body;
        const newGroup = new Group({ name, members });
        await newGroup.save();
        res.status(201).json(newGroup);
    } catch (error) {
        console.error("Create Group Error:", error);
        res.status(500).json({ error: "Error creating group" });
    }
});

// Get All Groups
app.get("/api/groups", async (req, res) => {
    try {
        const groups = await Group.find().populate('members');
        res.json(groups);
    } catch (error) {
        res.status(500).json({ error: "Error fetching groups" });
    }
});

// Delete Group
app.delete("/api/groups/:id", async (req, res) => {
    try {
        await Group.findByIdAndDelete(req.params.id);
        res.json({ message: "Group deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: "Error deleting group" });
    }
});

// --- Notification API ---

// Create Notification (Manual Message)
app.post("/api/notifications", async (req, res) => {
    try {
        const { recipientId, message, type } = req.body;
        const notification = new Notification({ recipientId, message, type });
        await notification.save();
        res.status(201).json(notification);
    } catch (error) {
        res.status(500).json({ error: "Error sending notification" });
    }
});

// Get Notifications for Employee
app.get("/api/notifications/:employeeId", async (req, res) => {
    try {
        const notifications = await Notification.find({ recipientId: req.params.employeeId }).sort({ date: -1 });
        res.json(notifications);
    } catch (error) {
        res.status(500).json({ error: "Error fetching notifications" });
    }
});

// Mark Notification as Read
app.put("/api/notifications/:id/read", async (req, res) => {
    try {
        await Notification.findByIdAndUpdate(req.params.id, { isRead: true });
        res.json({ message: "Marked as read" });
    } catch (error) {
        res.status(500).json({ error: "Error updating notification" });
    }
});

// --- Question Bank API ---

// Create Question Bank
app.post("/api/question-banks", async (req, res) => {
    try {
        const newBank = new QuestionBank(req.body);
        await newBank.save();
        res.status(201).json(newBank);
    } catch (error) {
        res.status(500).json({ error: "Error creating question bank" });
    }
});

// Get All Question Banks
app.get("/api/question-banks", async (req, res) => {
    try {
        const banks = await QuestionBank.find().sort({ createdAt: -1 });
        res.json(banks);
    } catch (error) {
        res.status(500).json({ error: "Error fetching question banks" });
    }
});

// Get Single Question Bank
app.get("/api/question-banks/:id", async (req, res) => {
    try {
        const bank = await QuestionBank.findById(req.params.id);
        if (!bank) return res.status(404).json({ error: "Question bank not found" });
        res.json(bank);
    } catch (error) {
        res.status(500).json({ error: "Error fetching question bank" });
    }
});

// Update Question Bank
app.put("/api/question-banks/:id", async (req, res) => {
    try {
        req.body.updatedAt = new Date();
        const bank = await QuestionBank.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!bank) return res.status(404).json({ error: "Question bank not found" });
        res.json(bank);
    } catch (error) {
        res.status(500).json({ error: "Error updating question bank" });
    }
});

// Delete Question Bank
app.delete("/api/question-banks/:id", async (req, res) => {
    try {
        await QuestionBank.findByIdAndDelete(req.params.id);
        res.json({ message: "Question bank deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: "Error deleting question bank" });
    }
});

// Add Question to Bank
app.post("/api/question-banks/:id/questions", async (req, res) => {
    try {
        const bank = await QuestionBank.findById(req.params.id);
        if (!bank) return res.status(404).json({ error: "Question bank not found" });
        bank.questions.push(req.body);
        bank.updatedAt = new Date();
        await bank.save();
        res.json(bank);
    } catch (error) {
        res.status(500).json({ error: "Error adding question" });
    }
});

// Update Question in Bank
app.put("/api/question-banks/:bankId/questions/:questionId", async (req, res) => {
    try {
        const bank = await QuestionBank.findById(req.params.bankId);
        if (!bank) return res.status(404).json({ error: "Question bank not found" });
        const question = bank.questions.id(req.params.questionId);
        if (!question) return res.status(404).json({ error: "Question not found" });
        Object.assign(question, req.body);
        bank.updatedAt = new Date();
        await bank.save();
        res.json(bank);
    } catch (error) {
        res.status(500).json({ error: "Error updating question" });
    }
});

// Delete Question from Bank
app.delete("/api/question-banks/:bankId/questions/:questionId", async (req, res) => {
    try {
        const bank = await QuestionBank.findById(req.params.bankId);
        if (!bank) return res.status(404).json({ error: "Question bank not found" });
        bank.questions.id(req.params.questionId).remove();
        bank.updatedAt = new Date();
        await bank.save();
        res.json(bank);
    } catch (error) {
        res.status(500).json({ error: "Error deleting question" });
    }
});

// Serve static files
app.use("/uploads", express.static("uploads"));
app.use("/uploads/videos", express.static(path.join(__dirname, "uploads", "videos")));

// Serve Frontend
app.use(express.static(path.join(__dirname, "../dist")));

app.get(/(.*)/, (req, res) => {
    res.sendFile(path.resolve(__dirname, "../dist", "index.html"));
});

const PORT = process.env.PORT || 5001;
const server = app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

// Initialize Socket.io
initializeSocket(server);
