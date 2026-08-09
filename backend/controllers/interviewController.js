const interviewEngine = require("../services/interviewEngine");
const sessionManager = require("../services/sessionManager");
const feedbackGenerator = require("../services/feedbackGenerator");

async function interview(req, res) {
    try {
        const { sessionId, candidateId, message } = req.body || {};
        if (!sessionId || typeof sessionId !== "string") return res.status(400).json({ error: "A sessionId is required." });
        const isStartingInterview = message === undefined || message === null;
        if (isStartingInterview) {
            if (!candidateId) return res.status(400).json({ error: "A candidateId is required to start an interview." });
            const session = await interviewEngine.startInterview(candidateId);
            if (!session) return res.status(404).json({ error: "Candidate not found. Check the candidate ID and try again." });
            sessionManager.createSession(sessionId, session);
            const question = session.questions[0];
            return res.json({ done: false, reply: question.text, meta: { candidate: session.candidate.member.name, questionNumber: 1, maxQuestions: session.maxQuestions, source: question.source } });
        }
        const session = sessionManager.getSession(sessionId);
        if (!session) return res.status(404).json({ error: "This interview session has expired. Please start again." });
        if (typeof message !== "string" || !message.trim()) return res.status(400).json({ error: "Please enter an answer before continuing." });
        const currentQuestion = session.questions[session.currentQuestion];
        if (!currentQuestion) return res.status(409).json({ error: "The interview is out of sync. Please start a new session." });
        session.history.push({ question: currentQuestion.text, answer: message.trim(), topic: currentQuestion.topic, difficulty: currentQuestion.difficulty, source: currentQuestion.source });
        const nextQuestion = await interviewEngine.moveToNextQuestion(session, message);
        if (!nextQuestion) {
            const feedback = await feedbackGenerator.generateFeedback(session.history);
            sessionManager.deleteSession(sessionId);
            return res.json({ done: true, reply: "Interview completed!", feedback });
        }
        sessionManager.updateSession(sessionId, session);
        return res.json({ done: false, reply: nextQuestion.text, meta: { questionNumber: session.currentQuestion + 1, maxQuestions: session.maxQuestions, source: nextQuestion.source } });
    } catch (error) {
        console.error("Interview error:", error);
        return res.status(500).json({ error: "Unable to continue the interview. Please try again." });
    }
}
module.exports = { interview };
