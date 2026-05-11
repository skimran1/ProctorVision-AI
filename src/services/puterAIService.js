// Service to handle AI generation using Puter.js (Client-side)

export const puterAIService = {
    generateTest: async (details) => {
        const { topic, level, testType, totalMarks, passingMarks, numberOfQuestions } = details;

        const prompt = `
            You are an expert technical interviewer and test creator.
            Generate a comprehensive and real technical assessment for an employee.

            Topic: ${topic}
            Difficulty Level: ${level}
            Test Type: ${testType}
            Total Marks: ${totalMarks}
            Number of Questions: ${numberOfQuestions}

            CRITICAL INSTRUCTIONS:
            1. You MUST generate EXACTLY ${numberOfQuestions} unique, well-thought-out questions. Do NOT just output a template or a single dummy question.
            2. The questions must be specifically about the Topic: "${topic}" at the "${level}" difficulty level.
            3. Each question must have exactly 4 valid options, and one correct answer. The correct answer MUST exactly match one of the strings in the options array.
            4. The sum of 'marks' for all questions MUST equal ${totalMarks}.
            5. Return ONLY a valid JSON object. No markdown, no markdown code blocks (do not wrap in \`\`\`json), no explanatory text.

            The JSON MUST strictly follow this structure:
            {
                "title": "Detailed Test Title (e.g., Advanced JavaScript Assessment)",
                "description": "A meaningful description of what this test covers.",
                "questions": [
                    {
                        "id": 1,
                        "question": "Actual question text here...",
                        "options": ["Valid Option 1", "Valid Option 2", "Valid Option 3", "Valid Option 4"],
                        "correctAnswer": "Valid Option 1",
                        "marks": 5
                    }
                    // ... generate all ${numberOfQuestions} questions following this structure
                ]
            }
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

            let text;
            if (typeof response === 'string') {
                text = response;
            } else if (response && response.message && response.message.content !== undefined) {
                text = response.message.content;
            } else {
                text = response;
            }

            let parsedData;
            if (typeof text === 'object' && text !== null) {
                // If it's already an object, puter may have parsed the JSON for us
                parsedData = text;
            } else {
                if (typeof text !== 'string') {
                    text = String(text);
                }
                // Clean up potentially wrapped JSON
                const jsonString = text.replace(/```json/gi, '').replace(/```/g, '').trim();
                parsedData = JSON.parse(jsonString);
            }

            // Normalize the output to prevent undefined properties in the frontend
            if (Array.isArray(parsedData)) {
                parsedData = {
                    title: topic + " Test",
                    description: "Generated Assessment",
                    questions: parsedData
                };
            } else if (parsedData && typeof parsedData === 'object' && !parsedData.questions) {
                // Try to find an array property that might hold the questions
                const arrayProp = Object.values(parsedData).find(val => Array.isArray(val));
                parsedData.questions = arrayProp || [];
            }

            if (parsedData && !parsedData.questions) {
                parsedData.questions = [];
            }
            if (parsedData && !parsedData.title) {
                parsedData.title = topic + " Test";
            }
            if (parsedData && !parsedData.description) {
                parsedData.description = "Generated Assessment";
            }

            // Ensure every question has required fields like 'options' to prevent frontend crashes
            if (Array.isArray(parsedData.questions)) {
                parsedData.questions = parsedData.questions.map((q, idx) => {
                    if (typeof q === 'string') {
                        return { id: idx + 1, question: q, options: ["True", "False"], correctAnswer: "True", marks: 1 };
                    }
                    return {
                        id: q.id || idx + 1,
                        question: q.question || q.title || `Raw AI output: ${JSON.stringify(q)}`,
                        options: Array.isArray(q.options) ? q.options : (q.options ? [String(q.options)] : ["Option 1", "Option 2"]), // Provide fallback options if none exist
                        correctAnswer: q.correctAnswer || q.answer || "",
                        marks: q.marks || 5
                    };
                });
            }

            return parsedData;

        } catch (error) {
            console.error("Puter AI Service Error:", error);
            throw error;
        }
    }
};
