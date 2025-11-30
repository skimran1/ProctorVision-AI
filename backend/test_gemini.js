const { GoogleGenerativeAI } = require("@google/generative-ai");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

async function testGemini() {
    console.log("Current Working Directory:", process.cwd());
    console.log("Looking for .env at:", path.join(__dirname, ".env"));

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.error("ERROR: GEMINI_API_KEY is missing from process.env");
        return;
        console.error("API CALL FAILED:", error);
    }
}

testGemini();
