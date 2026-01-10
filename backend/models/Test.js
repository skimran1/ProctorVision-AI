const mongoose = require("mongoose");

const TestSchema = new mongoose.Schema({
    employeeId: { type: String, required: true },
    employeeName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    topic: { type: String, required: true },
    level: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true },
    testType: { type: String, required: true },
    totalMarks: { type: Number, required: true },
    passingMarks: { type: Number, required: true },
    numberOfQuestions: { type: Number, required: true },
    timeDuration: { type: Number, required: true }, // in minutes
    obtainedMarks: { type: Number, default: 0 },
    proctoringLogs: [{
        timestamp: Date,
        logType: String, // 'TAB_SWITCH', 'NOISE_DETECTED', 'FACE_ISSUE'
        message: String
    }],
    status: { type: String, default: 'Pending' },
    assignedDate: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Test", TestSchema);
