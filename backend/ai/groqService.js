const Groq = require('groq-sdk');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const { getMockTest } = require("./mockTest");

const generateTest = async (topic, level, testType, totalMarks, passingMarks, numberOfQuestions) => {
    try {
        const prompt = `
            You are an expert technical interviewer and test creator.
            Generate a comprehensive and real technical assessment for an employee.

            Topic: ${topic}
            Difficulty Level: ${level}
            Test Type: ${testType}
            Total Marks: ${totalMarks}
            Number of Questions: ${numberOfQuestions}

            CRITICAL INSTRUCTIONS:
            1. You MUST generate EXACTLY ${numberOfQuestions} unique, well-thought-out questions.
            2. The questions must be specifically about the Topic: "${topic}" at the "${level}" difficulty level.
            3. Each question must have exactly 4 valid options, and one correct answer. The correct answer MUST exactly match one of the strings in the options array.
            4. The sum of 'marks' for all questions MUST equal ${totalMarks}.
            5. Return ONLY a valid JSON object. No markdown, no markdown code blocks, no explanatory text.

            The JSON MUST strictly follow this structure:
            {
                "title": "Detailed Test Title",
                "description": "A meaningful description of what this test covers.",
                "questions": [
                    {
                        "id": 1,
                        "question": "Actual question text here...",
                        "options": ["Valid Option 1", "Valid Option 2", "Valid Option 3", "Valid Option 4"],
                        "correctAnswer": "Valid Option 1",
                        "marks": 5
                    }
                ]
            }
        `;

        const chatCompletion = await groq.chat.completions.create({
            messages: [{ role: "user", content: prompt }],
            model: "llama-3.3-70b-versatile", // Using supported model
            temperature: 0.5,
            response_format: { type: "json_object" }
        });

        const text = chatCompletion.choices[0]?.message?.content || "";
        const jsonString = text.replace(/```json/gi, '').replace(/```/g, '').trim();

        // Ensure logs directory exists
        if (!fs.existsSync(path.join(__dirname, 'logs'))) {
            fs.mkdirSync(path.join(__dirname, 'logs'));
        }
        const logPath = path.join(__dirname, 'logs', 'groq_response.json');
        fs.writeFileSync(logPath, jsonString);

        return JSON.parse(jsonString);

    } catch (error) {
        console.error("Error generating test with Groq:", error);
        console.log("⚠️ Switching to Mock Data due to API Error");
        return getMockTest(topic, level, numberOfQuestions);
    }
};

module.exports = { generateTest };
