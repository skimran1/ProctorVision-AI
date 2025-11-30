const { GoogleGenerativeAI } = require("@google/generative-ai");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

async function listModels() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.error("ERROR: GEMINI_API_KEY is missing.");
        return;
    }

    try {
        // We can't use the SDK to list models easily in all versions, 
        // but we can try a simple fetch if the SDK doesn't expose it directly 
        // or just try to use the SDK's model listing if available.
        // The Node SDK doesn't always expose listModels directly on the top level class in older versions,
        // but let's try the standard way or a direct fetch.

        // Actually, for the Node SDK:
        // There isn't a direct 'listModels' method on GoogleGenerativeAI instance in some versions.
        // Let's try a direct REST call to be sure, using the key.

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
        const data = await response.json();

        if (data.error) {
            console.error("Error listing models:", data.error);
        } else {
            console.log("Available Models:");
            if (data.models) {
                data.models.forEach(m => {
                    if (m.supportedGenerationMethods && m.supportedGenerationMethods.includes("generateContent")) {
                        console.log(`- ${m.name}`);
                    }
                });
            } else {
                console.log("No models found in response:", data);
            }
        }

    } catch (error) {
        console.error("FAILED:", error);
    }
}

listModels();
