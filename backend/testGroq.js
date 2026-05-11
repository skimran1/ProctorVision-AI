require('dotenv').config();
const Groq = require('groq-sdk');

async function testAPI() {
    console.log("Checking Groq API Key...");
    if (!process.env.GROQ_API_KEY) {
        console.error("❌ GROQ_API_KEY is not set in the .env file!");
        return;
    }
    
    console.log("✅ API Key found in .env. Initializing Groq client...");
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

    try {
        console.log("Sending a test prompt to 'llama-3.3-70b-versatile'...");
        
        const chatCompletion = await groq.chat.completions.create({
            messages: [{ role: "user", content: "Reply exactly with the word 'SUCCESS' if you receive this message." }],
            model: "llama-3.3-70b-versatile",
            temperature: 0.5,
        });

        const reply = chatCompletion.choices[0]?.message?.content;
        console.log("✅ Received reply from Groq:");
        console.log(`"${reply}"`);
        console.log("\n🎉 The Groq API is working perfectly!");

    } catch (error) {
        console.error("\n❌ Error communicating with Groq API:");
        console.error(error.message || error);
    }
}

testAPI();
