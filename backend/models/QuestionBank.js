const mongoose = require("mongoose");

const QuestionBankSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String },
    category: { type: String }, // e.g., 'Technical', 'General', 'Coding'
    questions: [{
        question: { type: String, required: true },
        options: [{ type: String }],
        correctAnswer: { type: String, required: true },
        marks: { type: Number, default: 1 },
        difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
        topic: { type: String },
        explanation: { type: String } // Explanation for the answer
    }],
    createdBy: { type: String }, // Admin/HR email
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("QuestionBank", QuestionBankSchema);
