const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const generateTest = async (topic, level, testType, totalMarks, passingMarks, numberOfQuestions) => {
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

        const prompt = `
            Generate a technical test for an employee.
            Topic: ${topic}
            Difficulty Level: ${level}
            Test Type: ${testType}
            Total Marks: ${totalMarks}
            Passing Marks: ${passingMarks}
            Number of Questions: ${numberOfQuestions}

            Please generate a JSON object with the following structure:
            {
                "title": "Test Title",
                "description": "Short description",
                "questions": [
                    {
                        "id": 1,
                        "question": "Question text",
                        "options": ["Option A", "Option B", "Option C", "Option D"],
                        "correctAnswer": "Option A",
                        "marks": 5
                    }
                ]
            }
            
            Ensure the total marks of all questions sum up to ${totalMarks}.
            Ensure there are exactly ${numberOfQuestions} questions.
            If the test type is "Coding", provide coding challenges instead of multiple choice, but keep the structure similar (options can be empty or hints).
            Return ONLY the JSON string, no markdown formatting.
        `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Clean up markdown code blocks if present
        const jsonString = text.replace(/```json/g, '').replace(/```/g, '').trim();

        // Log the response
        const logPath = path.join(__dirname, 'logs', 'gemini_response.json');
        fs.writeFileSync(logPath, jsonString);

        return JSON.parse(jsonString);

    } catch (error) {
        console.error("Error generating test with Gemini:", error);
        throw error;
    }
};

module.exports = { generateTest };
