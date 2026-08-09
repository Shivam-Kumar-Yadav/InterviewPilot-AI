const candidates = require("../data/candidates.json");
const questionGenerator = require("./questionGenerator");

const DEFAULT_QUESTION_COUNT = 8;

function getCandidate(id) {
    return candidates.candidates.find(
        (candidate) => String(candidate.member.id) === String(id)
    );
}

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function difficultyIndex(difficulty) {
    const index = questionGenerator.DIFFICULTIES.indexOf(difficulty);
    return index === -1 ? 0 : index;
}

function getAnswerPerformance(answer = "") {
    const normalizedAnswer = String(answer).trim().toLowerCase();

    const weakPhrases = [
        "don't know",
        "dont know",
        "do not know",
        "no idea",
        "not sure",
        "skip",
        "i cannot"
    ];

    if (
        !normalizedAnswer ||
        weakPhrases.some((phrase) => normalizedAnswer.includes(phrase))
    ) {
        return -2;
    }

    const words = normalizedAnswer.split(/\s+/).filter(Boolean);
    const technicalTerms = [
        "because",
        "example",
        "database",
        "api",
        "python",
        "model",
        "vector",
        "embedding",
        "token",
        "algorithm",
        "function",
        "class",
        "query",
        "index",
        "transformer",
        "prompt",
        "deployment"
    ];

    const technicalTermCount = technicalTerms.filter((term) =>
        normalizedAnswer.includes(term)
    ).length;

    if (words.length >= 30 && technicalTermCount >= 2) {
        return 1;
    }

    if (words.length >= 12 || technicalTermCount >= 1) {
        return 0;
    }

    return -1;
}

/*
  Difficulty progression:
  Q1-Q2: easy baseline
  Q3-Q5: medium baseline
  Q6+: hard baseline

  The previous answer can move the next question one level up or down.
*/
function getNextDifficulty(session, answer) {
    const nextQuestionNumber = session.questions.length + 1;

    let baselineDifficulty = 0;

    if (nextQuestionNumber >= 6) {
        baselineDifficulty = 2;
    } else if (nextQuestionNumber >= 3) {
        baselineDifficulty = 1;
    }

    const performance = getAnswerPerformance(answer);
    const adjustment =
        performance >= 1 ? 1 :
        performance <= -2 ? -1 :
        0;

    return questionGenerator.DIFFICULTIES[
        clamp(baselineDifficulty + adjustment, 0, 2)
    ];
}

function addNextQuestion(session, answer = "") {
    const topics = questionGenerator.getTopics();

    if (topics.length === 0) {
        throw new Error("Question bank is empty.");
    }

    const topic = topics[session.topicIndex % topics.length];
    const difficulty = getNextDifficulty(session, answer);

    const question = questionGenerator.pickQuestion({
        topic,
        difficulty,
        usedQuestionIds: session.usedQuestionIds
    });

    session.questions.push(question);
    session.usedQuestionIds.push(question.id);
    session.topicIndex += 1;

    return question;
}

function startInterview(candidateId) {
    const candidate = getCandidate(candidateId);

    if (!candidate) {
        return null;
    }

    const session = {
        candidate,
        currentQuestion: 0,
        history: [],
        questions: [],
        usedQuestionIds: [],
        topicIndex: 0,
        maxQuestions: DEFAULT_QUESTION_COUNT
    };

    addNextQuestion(session);

    return session;
}

function moveToNextQuestion(session, answer) {
    const isLastQuestion =
        session.currentQuestion >= session.maxQuestions - 1;

    if (isLastQuestion) {
        return null;
    }

    const nextQuestion = addNextQuestion(session, answer);
    session.currentQuestion += 1;

    return nextQuestion;
}

module.exports = {
    getCandidate,
    startInterview,
    moveToNextQuestion
};