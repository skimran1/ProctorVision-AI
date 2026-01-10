const { GoogleGenerativeAI } = require("@google/generative-ai");
const path = require("path");
// Force override to ensure we get the key from .env
require("dotenv").config({ path: path.join(__dirname, ".env"), override: true });

async function listModels() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.error("ERROR: GEMINI_API_KEY is missing.");
        return;
    }

    console.log(`Using API Key: ${apiKey.substring(0, 10)}...`);

    try {
        // Direct REST call to list models
        const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
        const response = await fetch(url);
        const data = await response.json();

        if (data.error) {
            console.error("Error listing models:", JSON.stringify(data.error, null, 2));
        } else {
            console.log("\n--- Available Models ---");
            if (data.models) {
                data.models.forEach(m => {
                    // Filter for models that support generateContent
                    if (m.supportedGenerationMethods && m.supportedGenerationMethods.includes("generateContent")) {
                        console.log(`- ${m.name} (${m.displayName})`);
                    }
                });
            } else {
                console.log("No models found in response:", data);
            }
            console.log("------------------------\n");
        }

    } catch (error) {
        console.error("FAILED:", error);
    }
}

listModels();
