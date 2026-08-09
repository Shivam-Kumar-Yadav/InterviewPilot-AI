const candidates = require("../data/candidates.json");
const questionGenerator = require("./questionGenerator");
const { generateQuestion } = require("./aiQuestionGenerator");

const DEFAULT_QUESTION_COUNT = 8;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
function getCandidate(id) { return candidates.candidates.find((candidate) => String(candidate.member.id).toUpperCase() === String(id).trim().toUpperCase()); }
function getAnswerPerformance(answer = "") {
    const value = String(answer).trim().toLowerCase();
    if (!value || /don't know|dont know|no idea|not sure|skip/i.test(value)) return -2;
    const terms = /because|example|database|api|model|vector|embedding|algorithm|query|deployment|testing/gi;
    return value.split(/\s+/).length >= 30 && (value.match(terms) || []).length >= 2 ? 1 : 0;
}
function getNextDifficulty(session, answer) {
    const baseline = session.questions.length + 1 >= 6 ? 2 : session.questions.length + 1 >= 3 ? 1 : 0;
    const adjustment = getAnswerPerformance(answer) >= 1 ? 1 : getAnswerPerformance(answer) <= -2 ? -1 : 0;
    return questionGenerator.DIFFICULTIES[clamp(baseline + adjustment, 0, 2)];
}
async function addNextQuestion(session, answer = "") {
    const topics = questionGenerator.getTopics();
    if (!topics.length) throw new Error("Question bank is empty.");
    const topic = topics[session.topicIndex % topics.length];
    const difficulty = getNextDifficulty(session, answer);
    let question;
    try { question = await generateQuestion({ candidate: session.candidate, topic, difficulty, history: session.history }); }
    catch (error) {
        console.warn("Question fallback selected:", error.message);
        question = questionGenerator.pickQuestion({ topic, difficulty, usedQuestionIds: session.usedQuestionIds });
        question.source = "offline";
    }
    session.questions.push(question);
    session.usedQuestionIds.push(question.id);
    session.topicIndex += 1;
    return question;
}
async function startInterview(candidateId) {
    const candidate = getCandidate(candidateId);
    if (!candidate) return null;
    const session = { candidate, currentQuestion: 0, history: [], questions: [], usedQuestionIds: [], topicIndex: 0, maxQuestions: DEFAULT_QUESTION_COUNT };
    await addNextQuestion(session);
    return session;
}
async function moveToNextQuestion(session, answer) {
    if (session.currentQuestion >= session.maxQuestions - 1) return null;
    const question = await addNextQuestion(session, answer);
    session.currentQuestion += 1;
    return question;
}
module.exports = { getCandidate, startInterview, moveToNextQuestion, DEFAULT_QUESTION_COUNT };
