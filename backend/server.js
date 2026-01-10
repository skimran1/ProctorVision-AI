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
const { generateTest } = require("./ai/geminiService");

const app = express();
app.use(express.json());
app.use(cors());

const mongoUri = process.env.MONGO_URI;
mongoose.connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log("MongoDB Connected"))
    .catch(err => console.log(err));

// Register Endpoint
app.post("/api/register", async (req, res) => {
    try {
        const { email, password } = req.body;
        console.log("Registering user:", email); // Debug log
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

        res.json({
            message: "Login successful",
            user: {
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        res.status(500).json({ error: "Error logging in" });
    }
});

// Admin Login Endpoint
const Admin = require("./models/Admin");
app.post("/api/admin/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        const admin = await Admin.findOne({ email });
        if (!admin) return res.status(400).json({ error: "Admin not found" });

        const isMatch = await bcrypt.compare(password, admin.password);
        if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

        res.json({ message: "Admin Login successful", admin: { email: admin.email } });
    } catch (error) {
        res.status(500).json({ error: "Error logging in" });
    }
});

// Create User Endpoint (for Admin)
app.post("/api/users", async (req, res) => {
    try {
        const { email, password, role } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({
            email,
            password: hashedPassword,
            role: role || 'candidate'
        });

        await newUser.save();
        res.status(201).json({ message: "User created successfully" });
    } catch (error) {
        res.status(500).json({ error: "Error creating user" });
    }
});

// Multer Config for File Uploads
const multer = require("multer");
const fs = require("fs");

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

// Create Employee Endpoint
const Employee = require("./models/Employee");
app.post("/api/employees", upload.single("profilePhoto"), async (req, res) => {
    try {
        const {
            fullName, email, phone, department, designation,
            roleType, joiningDate, workLocation, gender, address,
            emergencyName, emergencyNumber, employeeId
        } = req.body;

        // 1. Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ error: "User already exists" });

        // 2. Check if Employee ID already exists
        const existingEmployeeId = await Employee.findOne({ employeeId });
        if (existingEmployeeId) return res.status(400).json({ error: "Employee ID already exists" });

        // 3. Generate Temp Password
        const tempPassword = "PV" + Math.floor(100000 + Math.random() * 900000);
        const hashedPassword = await bcrypt.hash(tempPassword, 10);

        // 4. Create User Account (Fixed Role: employee)
        const newUser = new User({
            email,
            password: hashedPassword,
            role: 'employee'
        });
        const savedUser = await newUser.save();

        // 5. Create Employee Record
        const newEmployee = new Employee({
            userId: savedUser._id,
            fullName,
            email,
            phone,
            employeeId, // Manual ID
            department,
            designation,
            roleType,
            joiningDate,
            workLocation,
            gender,
            address,
            systemRole: 'employee', // Fixed Role
            emergencyContact: {
                name: emergencyName,
                number: emergencyNumber
            },
            profilePhoto: req.file ? req.file.path : null
        });

        await newEmployee.save();

        res.status(201).json({
            message: "Employee created successfully",
            employeeId,
            tempPassword
        });

    } catch (error) {
        console.error("Error creating employee:", error);
        res.status(500).json({ error: "Error creating employee record" });
    }
});

// Get All Employees Endpoint
app.get("/api/employees", async (req, res) => {
    try {
        const employees = await Employee.find();
        res.json(employees);
    } catch (error) {
        console.error("Error fetching employees:", error);
        res.status(500).json({ error: "Error fetching employees" });
    }
});

// Assign Test Endpoint
const Test = require("./models/Test");
app.post("/api/tests", async (req, res) => {
    try {
        const { employeeId, employeeName, email, phone, topic, level, testType, totalMarks, passingMarks, numberOfQuestions, timeDuration } = req.body;

        const newTest = new Test({
            employeeId,
            employeeName,
            email,
            phone,
            topic,
            level,
            testType,
            totalMarks,
            passingMarks,
            numberOfQuestions,
            timeDuration
        });

        await newTest.save();
        res.status(201).json({ message: "Test assigned successfully" });
    } catch (error) {
        console.error("Error assigning test:", error);
        res.status(500).json({ error: "Error assigning test" });
    }
});

// AI Test Generation Endpoint
const { generateTest } = require("./ai/geminiService");

app.post("/api/tests/start", async (req, res) => {
    try {
        const { topic, level, testType, totalMarks, passingMarks, numberOfQuestions } = req.body;

        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({ error: "Gemini API Key is missing in backend configuration." });
        }

        const testData = await generateTest(topic, level, testType, totalMarks, passingMarks, numberOfQuestions);
        res.json(testData);
    } catch (error) {
        console.error("Error starting test:", error);
        res.status(500).json({ error: "Failed to generate test. Please try again." });
    }
});

// Submit Test Endpoint
app.post("/api/tests/submit", async (req, res) => {
    try {
        const { testId, obtainedMarks, proctoringLogs } = req.body;

        const updatedTest = await Test.findByIdAndUpdate(
            testId,
            {
                status: 'Completed',
                obtainedMarks: obtainedMarks,
                proctoringLogs: proctoringLogs || []
            },
            { new: true }
        );

        if (!updatedTest) {
            return res.status(404).json({ error: "Test not found" });
        }

        res.json({ message: "Test submitted successfully", test: updatedTest });
    } catch (error) {
        console.error("Error submitting test:", error);
        res.status(500).json({ error: "Error submitting test" });
    }
});

// Get Tests Endpoint
app.get("/api/tests", async (req, res) => {
    try {
        const { email } = req.query;
        // Case-insensitive search
        const query = email ? { email: { $regex: new RegExp(`^${email}$`, 'i') } } : {};
        const tests = await Test.find(query).sort({ assignedDate: -1 });
        res.json(tests);
    } catch (error) {
        console.error("Error fetching tests:", error);
        res.status(500).json({ error: "Error fetching tests" });
    }
});

// Report Analytics Endpoint
app.get("/api/reports/dashboard", async (req, res) => {
    try {
        const totalTests = await Test.countDocuments();
        const completedTests = await Test.countDocuments({ status: "Completed" });
        const pendingTests = await Test.countDocuments({ status: "Pending" });

        // Calculate Average Score of Completed Tests
        const completedTestsData = await Test.find({ status: "Completed" }, { obtainedMarks: 1, totalMarks: 1 });
        let totalObtained = 0;
        let totalMax = 0;

        completedTestsData.forEach(test => {
            totalObtained += test.obtainedMarks || 0;
            totalMax += test.totalMarks || 100;
        });

        const avgScore = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100) : 0;

        // Recent Activity (Last 50 tests of any status for reporting table)
        // Fetch Recent Activity (Limit 50)
        const recentTestsPromise = Test.find()
            .sort({ assignedDate: -1 })
            .limit(50)
            .select("employeeName topic obtainedMarks totalMarks status assignedDate proctoringLogs");

        // Fetch ALL Pending Tests (to ensure they appear in the list regardless of age)
        const pendingTestsDetailsPromise = Test.find({ status: "Pending" })
            .sort({ assignedDate: -1 })
            .select("employeeName topic obtainedMarks totalMarks status assignedDate proctoringLogs");

        const [recentTestsData, pendingTestsData] = await Promise.all([recentTestsPromise, pendingTestsDetailsPromise]);

        // Merge and Deduplicate
        const testMap = new Map();

        // Add Pending tests first (so they are definitely included)
        pendingTestsData.forEach(test => testMap.set(test._id.toString(), test));

        // Add Recent tests (this will overwrite duplicates, which is fine as data is same)
        recentTestsData.forEach(test => testMap.set(test._id.toString(), test));

        // Convert back to array and sort by date descending
        const recentTests = Array.from(testMap.values()).sort((a, b) =>
            new Date(b.assignedDate) - new Date(a.assignedDate)
        );

        res.json({
            stats: {
                totalTests,
                completedTests,
                pendingTests,
                avgScore
            },
            recentTests
        });

    } catch (error) {
        console.error("Error fetching report analytics:", error);
        res.status(500).json({ error: "Error fetching analytics" });
    }
});

// Serve static files
app.use("/uploads", express.static("uploads"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
