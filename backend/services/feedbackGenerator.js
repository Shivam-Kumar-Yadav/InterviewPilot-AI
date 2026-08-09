const { askGemini } = require("./geminiService");

function clamp(value) { return Math.max(0, Math.min(100, Math.round(value))); }

function offlineFeedback(history) {
    const answers = history.map((item) => String(item.answer || "").trim());
    const wordCounts = answers.map((answer) => answer ? answer.split(/\s+/).length : 0);
    const averageWords = wordCounts.reduce((sum, count) => sum + count, 0) / Math.max(answers.length, 1);
    const strongAnswers = answers.filter((answer) => answer.split(/\s+/).length >= 18).length;
    const emptyAnswers = answers.filter((answer) => !answer || /don't know|dont know|no idea|skip/i.test(answer)).length;
    const technicalTerms = /api|database|algorithm|model|embedding|vector|deployment|index|function|security|testing|query/gi;
    const termHits = answers.reduce((sum, answer) => sum + (answer.match(technicalTerms) || []).length, 0);
    const technicalScore = clamp(42 + strongAnswers * 7 + termHits * 2 - emptyAnswers * 12);
    const communicationScore = clamp(45 + Math.min(averageWords, 35) * 1.4 - emptyAnswers * 10);
    const problemSolvingScore = clamp(40 + strongAnswers * 8 + Math.min(termHits, 12) * 2 - emptyAnswers * 12);
    const overallScore = clamp(technicalScore * .45 + communicationScore * .25 + problemSolvingScore * .30);
    return {
        overallScore, technicalScore, communicationScore, problemSolvingScore,
        strengths: strongAnswers ? ["Provided substantive answers across the interview.", "Engaged with technical concepts and examples."] : ["Completed the interview and attempted each question."],
        weaknesses: emptyAnswers ? ["Several answers lacked detail or were skipped.", "Add concrete examples when explaining decisions."] : ["Some answers could be more structured and concise."],
        recommendations: ["Use a situation-action-result structure for examples.", "Explain trade-offs, not only definitions.", "Practice with timed technical questions."],
        hireDecision: overallScore >= 75 ? "Strong Hire" : overallScore >= 60 ? "Consider" : "Needs Further Assessment",
        source: "offline"
    };
}

function parseJson(text) {
    const match = text.replace(/```json|```/gi, "").match(/\{[\s\S]*\}/);
    if (!match) throw new Error("No JSON object in Gemini response.");
    const value = JSON.parse(match[0]);
    ["overallScore", "technicalScore", "communicationScore", "problemSolvingScore"].forEach((key) => value[key] = clamp(Number(value[key])));
    ["strengths", "weaknesses", "recommendations"].forEach((key) => value[key] = Array.isArray(value[key]) ? value[key].slice(0, 4) : []);
    value.hireDecision = value.hireDecision || "Needs Further Assessment";
    value.source = "gemini";
    return value;
}

async function generateFeedback(history) {
    const fallback = offlineFeedback(history);
    const prompt = `You are a senior technical interviewer. Evaluate this interview history and return ONLY valid JSON with overallScore, technicalScore, communicationScore, problemSolvingScore (0-100), strengths, weaknesses, recommendations, and hireDecision. Be specific and fair. History: ${JSON.stringify(history)}`;
    try { return parseJson(await askGemini(prompt)); }
    catch (error) { console.warn("Feedback fallback selected:", error.message); return fallback; }
}

module.exports = { generateFeedback, offlineFeedback };
