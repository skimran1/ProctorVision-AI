const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env"), override: true });

async function verifyDeepSeek() {
    const apiKey = process.env.DEEPSEEK_API_KEY;

    // Check if key is present
    if (!apiKey) {
        console.error("❌ Error: DEEPSEEK_API_KEY is missing in backend/.env file");
        console.log("Please add: DEEPSEEK_API_KEY=your_key_here to backend/.env");
        return;
    }

    console.log(`Using DeepSeek API Key: ${apiKey.substring(0, 8)}...`);
    console.log("Sending 'hi' to DeepSeek API...");

    try {
        const response = await fetch("https://api.deepseek.com/chat/completions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: "deepseek-chat",
                messages: [
                    { role: "system", content: "You are a helpful assistant." },
                    { role: "user", content: "hi" }
                ],
                stream: false
            })
        });

        const data = await response.json();

        if (response.ok) {
            console.log("\n✅ DeepSeek API is working!");
            console.log("Reply:", data.choices[0].message.content);
        } else {
            console.error("\n❌ API Request Failed:");
            console.error("Status:", response.status);
            console.error("Error:", JSON.stringify(data, null, 2));
        }

    } catch (error) {
        console.error("\n❌ Network/Script Error:", error.message);
    }
}

verifyDeepSeek();
