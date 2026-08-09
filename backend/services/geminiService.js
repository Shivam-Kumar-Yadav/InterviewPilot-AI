const { GoogleGenAI } = require("@google/genai");

class GeminiUnavailableError extends Error {
    constructor(message, cause) {
        super(message);
        this.name = "GeminiUnavailableError";
        this.cause = cause;
    }
}

function getClient() {
    if (!process.env.GEMINI_API_KEY) {
        throw new GeminiUnavailableError("Gemini API key is not configured.");
    }
    return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
}

async function askGemini(prompt) {
    try {
        const response = await getClient().models.generateContent({
            model: process.env.GEMINI_MODEL || "gemini-2.0-flash",
            contents: prompt
        });
        const text = response.text && response.text.trim();
        if (!text) throw new Error("Gemini returned an empty response.");
        return text;
    } catch (error) {
        if (error instanceof GeminiUnavailableError) throw error;
        throw new GeminiUnavailableError("Gemini is temporarily unavailable.", error);
    }
}

module.exports = { askGemini, GeminiUnavailableError };
