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
const { generateTest } = require("./ai/geminiService");

const createDefaultAdmin = require("./seedAdmin");

const app = express();
app.use(express.json());
app.use(cors());

const mongoUri = process.env.MONGO_URI;
mongoose.connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => {
        console.log("MongoDB Connected");
        createDefaultAdmin(); // Auto-create admin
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

// Admin Login Endpoint
app.post("/api/admin/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        const admin = await Admin.findOne({ email });

        if (!admin) {
            return res.status(400).json({ error: "Admin not found" });
        }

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
                employeeName: emp.fullName, // Ensure frontend sends 'fullName' as part of employee object
                email: emp.email,
                phone: emp.phone
            }));
            await Test.insertMany(tests);
            res.status(201).json({ message: `Successfully assigned test to ${employees.length} employees` });
        } else {
            // Single Assignment (Backward Compatibility)
            const newTest = new Test(req.body);
            await newTest.save();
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

// Submit Test
app.post("/api/tests/submit", async (req, res) => {
    try {
        const updatedTest = await Test.findByIdAndUpdate(req.body.testId, { status: 'Completed', obtainedMarks: req.body.obtainedMarks, proctoringLogs: req.body.proctoringLogs || [] }, { new: true });
        if (!updatedTest) return res.status(404).json({ error: "Test not found" });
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

        const recentTestsPromise = Test.find().sort({ assignedDate: -1 }).limit(50).select("employeeName topic obtainedMarks totalMarks status assignedDate proctoringLogs");
        const pendingTestsDetailsPromise = Test.find({ status: "Pending" }).sort({ assignedDate: -1 }).select("employeeName topic obtainedMarks totalMarks status assignedDate proctoringLogs");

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

// Serve static files
app.use("/uploads", express.static("uploads"));

// Serve Frontend
app.use(express.static(path.join(__dirname, "../dist")));

app.get(/(.*)/, (req, res) => {
    res.sendFile(path.resolve(__dirname, "../dist", "index.html"));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
