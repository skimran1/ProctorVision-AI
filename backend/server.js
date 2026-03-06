const path = require("path");
const crypto = require("crypto");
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
const Ticket = require("./models/Ticket");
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

// Login Endpoint (HR / Employee / Candidate)
app.post("/api/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ error: "User not found" });

        if (!user.isVerified) {
            return res.status(403).json({ error: "Account not verified. Please use the link sent to your email to set your password." });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

        res.json({ message: "Login successful", user: { email: user.email, role: user.role } });
    } catch (error) {
        res.status(500).json({ error: "Error logging in" });
    }
});

// Forgot Password - send reset email
app.post("/api/auth/forgot-password", async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ error: "Email is required" });
        }

        const user = await User.findOne({ email });
        if (!user) {
            // Do not reveal whether the email exists
            return res.json({ message: "If an account exists for this email, a reset link has been sent." });
        }

        const resetToken = crypto.randomBytes(32).toString("hex");
        const resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

        user.resetPasswordToken = resetToken;
        user.resetPasswordExpires = resetPasswordExpires;
        await user.save();

        const frontendBase = (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/+$/, "");
        const resetLink = `${frontendBase}/reset-password?token=${resetToken}`;
        await sendEmail(email, "passwordReset", resetLink);

        res.json({ message: "If an account exists for this email, a reset link has been sent." });
    } catch (error) {
        console.error("Forgot Password Error:", error);
        res.status(500).json({ error: "Error processing password reset request" });
    }
});

// Reset Password - set new password using token
app.post("/api/auth/reset-password", async (req, res) => {
    try {
        const { token, password } = req.body;
        if (!token || !password) {
            return res.status(400).json({ error: "Token and new password are required" });
        }

        const user = await User.findOne({
            resetPasswordToken: token,
            resetPasswordExpires: { $gt: new Date() }
        });

        if (!user) {
            return res.status(400).json({ error: "Invalid or expired reset link" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        user.password = hashedPassword;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        user.isVerified = true; // ensure account is verified after successful reset
        await user.save();

        res.json({ message: "Password reset successfully. You can now log in." });
    } catch (error) {
        console.error("Reset Password Error:", error);
        res.status(500).json({ error: "Error resetting password" });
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

// Create & Invite User Endpoint (for Admin)
app.post("/api/users", async (req, res) => {
    try {
        const { email, role } = req.body;
        const existingUser = await User.findOne({ email });
        if (existingUser && existingUser.isVerified) {
            return res.status(400).json({ error: "User already exists and is already verified" });
        }

        const inviteToken = crypto.randomBytes(32).toString("hex");
        const inviteTokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
        const randomPassword = crypto.randomBytes(16).toString("hex");
        const hashedPassword = await bcrypt.hash(randomPassword, 10);

        let user;
        if (existingUser) {
            existingUser.role = role || existingUser.role || "candidate";
            existingUser.password = hashedPassword;
            existingUser.inviteToken = inviteToken;
            existingUser.inviteTokenExpires = inviteTokenExpires;
            existingUser.isVerified = false;
            user = await existingUser.save();
        } else {
            user = await new User({
                email,
                password: hashedPassword,
                role: role || "candidate",
                isVerified: false,
                inviteToken,
                inviteTokenExpires
            }).save();
        }

        const frontendBase = (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/+$/, "");
        const inviteLink = `${frontendBase}/set-password?token=${inviteToken}`;
        const emailResult = await sendEmail(email, "userInvite", inviteLink, user.role);

        if (emailResult.success) {
            return res.status(201).json({ message: "User invited successfully. An email has been sent to set the password." });
        }
        res.status(201).json({
            message: "User created, but the invitation email could not be sent. Share the set-password link manually.",
            inviteLink
        });
    } catch (error) {
        console.error("Create/Invite User Error:", error);
        res.status(500).json({ error: "Error creating user" });
    }
});

// Complete invite: set password and verify account
app.post("/api/auth/complete-invite", async (req, res) => {
    try {
        const { token, password } = req.body;
        if (!token || !password) {
            return res.status(400).json({ error: "Token and password are required" });
        }

        const user = await User.findOne({
            inviteToken: token,
            inviteTokenExpires: { $gt: new Date() }
        });

        if (!user) {
            return res.status(400).json({ error: "Invalid or expired invite link" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        user.password = hashedPassword;
        user.isVerified = true;
        user.inviteToken = undefined;
        user.inviteTokenExpires = undefined;
        await user.save();

        res.json({ message: "Password set successfully. You can now log in." });
    } catch (error) {
        console.error("Complete Invite Error:", error);
        res.status(500).json({ error: "Error completing invitation" });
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

        // Create user in unverified state with invite token
        const inviteToken = crypto.randomBytes(32).toString("hex");
        const inviteTokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

        const savedUser = await new User({
            email,
            password: hashedPassword,
            role: 'employee',
            isVerified: false,
            inviteToken,
            inviteTokenExpires
        }).save();

        await new Employee({
            userId: savedUser._id,
            fullName, email, phone, employeeId, department, designation, roleType,
            joiningDate, workLocation, gender, address, systemRole: 'employee',
            emergencyContact: { name: emergencyName, number: emergencyNumber },
            profilePhoto: req.file ? req.file.path : null
        }).save();

        const frontendBase = (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/+$/, "");
        const inviteLink = `${frontendBase}/set-password?token=${inviteToken}`;
        const emailResult = await sendEmail(email, "userInvite", inviteLink, "employee");

        if (emailResult.success) {
            return res.status(201).json({ message: "Employee created successfully and invite email sent.", employeeId });
        }
        res.status(201).json({
            message: "Employee created, but the invitation email could not be sent. Share the set-password link manually.",
            employeeId,
            inviteLink
        });
    } catch (error) {
        console.error("Create Employee Error:", error);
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
            sender: 'System',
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
                sender: 'System',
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
        const updatedTest = await Test.findByIdAndUpdate(
            req.body.testId,
            {
                status: 'Completed',
                obtainedMarks: req.body.obtainedMarks,
                proctoringLogs: req.body.proctoringLogs || [],
                completedDate: new Date()
            },
            { new: true }
        );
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
        const { recipientId, message, type, sender } = req.body;
        const notification = new Notification({ recipientId, message, type, sender: sender || 'HR' });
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

// --- Support Tickets API ---

// Create support ticket
app.post("/api/tickets", async (req, res) => {
    try {
        const { employeeId, email, subject, description } = req.body;
        if (!employeeId || !email || !subject || !description) {
            return res.status(400).json({ error: "All fields are required" });
        }

        const ticket = new Ticket({ employeeId, email, subject, description });
        await ticket.save();
        res.status(201).json(ticket);
    } catch (error) {
        console.error("Create Ticket Error:", error);
        res.status(500).json({ error: "Error creating support ticket" });
    }
});

// Get tickets for an employee
app.get("/api/tickets", async (req, res) => {
    try {
        const { employeeId } = req.query;
        if (!employeeId) {
            return res.status(400).json({ error: "employeeId query param is required" });
        }
        const tickets = await Ticket.find({ employeeId }).sort({ createdAt: -1 });
        res.json(tickets);
    } catch (error) {
        console.error("Get Tickets Error:", error);
        res.status(500).json({ error: "Error fetching support tickets" });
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

// Serve Frontend (SPA)
const distPath = path.join(__dirname, "..", "dist");
const indexPath = path.join(distPath, "index.html");
app.use(express.static(distPath));

// SPA fallback: for any non-API GET request, serve index.html so client-side routes (e.g. /set-password) work
// Use app.use here instead of app.get(\"*\") because Express 5's path-to-regexp does not accept \"*\" as a path.
app.use((req, res, next) => {
    if (req.method !== "GET") return next();
    if (req.path.startsWith("/api")) return next();
    if (req.path.startsWith("/uploads")) return next();

    if (!fs.existsSync(indexPath)) {
        console.warn("Frontend not built: dist/index.html missing. Run npm run build.");
        return res.status(503).send("Frontend not built. Run npm run build.");
    }

    res.sendFile(path.resolve(indexPath));
});

const PORT = process.env.PORT || 5001;
const server = app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

// Initialize Socket.io
initializeSocket(server);
