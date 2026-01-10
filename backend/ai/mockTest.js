const getMockTest = (topic, level, numberOfQuestions) => {
    return {
        "title": `Mock Test: ${topic}`,
        "description": `This is a generated mock test for ${topic} (${level}) because the AI service is currently unavailable.`,
        "questions": Array.from({ length: numberOfQuestions }, (_, i) => ({
            "id": i + 1,
            "question": `Sample Question ${i + 1} about ${topic}`,
            "options": [
                `Option A for Q${i + 1}`,
                `Option B for Q${i + 1}`,
                `Option C for Q${i + 1}`,
                `Option D for Q${i + 1}`
            ],
            "correctAnswer": `Option A for Q${i + 1}`,
            "marks": 5
        }))
    };
};

module.exports = { getMockTest };
