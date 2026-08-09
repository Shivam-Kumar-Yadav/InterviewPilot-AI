const { askGemini } = require("./geminiService");

async function generateQuestion({ candidate, topic, difficulty, history }) {
    const previousAnswer = history.length ? history[history.length - 1].answer : "None";
    const prompt = `You are conducting a ${difficulty} technical interview for ${candidate.member.name}, a ${candidate.member.jobRole} with ${candidate.member.yearsExperience} years of experience. Ask exactly one concise question about ${topic}. Use the previous answer only to make it adaptive: ${previousAnswer}. Return plain text only, under 55 words.`;
    const text = (await askGemini(prompt)).replace(/```/g, "").trim();
    if (text.length < 12 || text.length > 500) throw new Error("Invalid generated question.");
    return { id: `gemini-${Date.now()}`, text, topic, difficulty, source: "gemini" };
}

module.exports = { generateQuestion };
