const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const { getMockTest } = require("./mockTest");

const generateTest = async (topic, level, testType, totalMarks, passingMarks, numberOfQuestions) => {
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

        // const apiKey = process.env.GEMINI_API_KEY;
        // console.log(`[DEBUG] Using API Key...`);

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

        // Retry Logic with Exponential Backoff
        let result;
        const retries = 3; // Max retries
        for (let i = 0; i < retries; i++) {
            try {
                result = await model.generateContent(prompt);
                break; // If successful, exit loop
            } catch (error) {
                if (error.status === 429 && i < retries - 1) {
                    const waitTime = Math.pow(2, i) * 1000; // 1s, 2s, 4s...
                    console.log(`Rate limited (429). Retrying in ${waitTime / 1000}s...`);
                    await new Promise(resolve => setTimeout(resolve, waitTime));
                } else {
                    throw error; // Throw if not 429 or max retries reached
                }
            }
        }
        const response = await result.response;
        const text = response.text();

        // Clean up markdown code blocks if present
        const jsonString = text.replace(/```json/g, '').replace(/```/g, '').trim();

        // Log the response
        const logPath = path.join(__dirname, 'logs', 'gemini_response.json');
        // Ensure logs directory exists
        if (!fs.existsSync(path.join(__dirname, 'logs'))) {
            fs.mkdirSync(path.join(__dirname, 'logs'));
        }
        fs.writeFileSync(logPath, jsonString);

        return JSON.parse(jsonString);

    } catch (error) {
        console.error("Error generating test with Gemini:", error);

        // Check for Rate Limit (429) or other errors and return mock data
        console.log("⚠️ Switching to Mock Data due to API Error");
        return getMockTest(topic, level, numberOfQuestions);
    }
};

module.exports = { generateTest };
