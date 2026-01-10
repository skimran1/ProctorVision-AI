// Service to handle AI generation using Puter.js (Client-side)

export const puterAIService = {
    generateTest: async (details) => {
        const { topic, level, testType, totalMarks, passingMarks, numberOfQuestions } = details;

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
            Return ONLY the valid JSON string, no markdown formatting, no code blocks.
        `;

        try {
            console.log("Generating test via Puter.js...");

            // Check if puter is loaded
            if (!window.puter) {
                throw new Error("Puter.js library not loaded. Please check your internet connection.");
            }

            // Call Puter AI
            // Using GPT-4o-mini or similar lightweight model for speed if possible, or letting Puter decide default (usually effective).
            const response = await window.puter.ai.chat(prompt);

            if (!response || !response.message || !response.message.content) {
                throw new Error("Invalid response from Puter AI");
            }

            const text = response.message.content;

            // Clean up potentially wrapped JSON
            const jsonString = text.replace(/```json/g, '').replace(/```/g, '').trim();

            return JSON.parse(jsonString);

        } catch (error) {
            console.error("Puter AI Service Error:", error);
            throw error;
        }
    }
};
