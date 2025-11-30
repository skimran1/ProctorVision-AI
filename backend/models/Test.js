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
    obtainedMarks: { type: Number, default: 0 },
    status: { type: String, default: 'Pending' },
    assignedDate: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Test", TestSchema);
