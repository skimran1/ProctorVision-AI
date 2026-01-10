const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require('fs');
const path = require('path');

// 1. Check if env var is already set (System/Terminal level)
if (process.env.GEMINI_API_KEY) {
    console.log("⚠️ CAUTION: GEMINI_API_KEY is already set in the environment!");
    console.log(`Current Env Value: ${process.env.GEMINI_API_KEY}`);
} else {
    console.log("ℹ️ GEMINI_API_KEY is NOT set in environment yet.");
}

const envPath = path.join(__dirname, '.env');
console.log(`Reading .env from: ${envPath}`);

try {
    const fileContent = fs.readFileSync(envPath, 'utf8');
    console.log("--- START .env FILE CONTENT ON DISK ---");
    console.log(fileContent);
    console.log("--- END .env FILE CONTENT ON DISK ---");
} catch (e) {
    console.error("❌ Could not read .env file:", e.message);
}

require('dotenv').config({ path: envPath, override: true });

const verifyKey = async () => {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
        console.error("❌ No GEMINI_API_KEY found in .env file.");
        process.exit(1);
    }

    console.log(`Loaded .env from: ${path.join(__dirname, '.env')}`);
    console.log(`FULL API Key: ${apiKey}`);

    try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

        console.log("Sending test request (gemini-2.0-flash)...");
        const result = await model.generateContent("Say 'Hello' if this works.");
        const response = await result.response;
        const text = response.text();

        console.log("✅ API Key is VALID!");
        console.log("Response:", text);

    } catch (error) {
        console.error("❌ API Key Check FAILED.");
        if (error.response) {
            console.error("Status:", error.response.status);
            console.error("Status Text:", error.response.statusText);
        } else {
            console.error("Error:", error.message);
        }
    }
};

verifyKey();
