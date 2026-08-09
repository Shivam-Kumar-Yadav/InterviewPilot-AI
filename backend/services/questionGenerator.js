const questionBank = require("../data/questions.json");

const DIFFICULTIES = ["easy", "medium", "hard"];

function getTopics() {
    return Object.keys(questionBank);
}

function createQuestionId(topic, difficulty, index) {
    return `${topic}::${difficulty}::${index}`;
}

function getQuestionsFor(topic, difficulty) {
    const category = questionBank[topic];

    if (!category || !Array.isArray(category[difficulty])) {
        return [];
    }

    return category[difficulty].map((text, index) => ({
        id: createQuestionId(topic, difficulty, index),
        text,
        topic,
        difficulty
    }));
}

function pickRandom(items) {
    return items[Math.floor(Math.random() * items.length)];
}

/*
  This file only reads and selects questions.
  Difficulty decisions, topic rotation, and session state stay in interviewEngine.js.
*/
function pickQuestion({ topic, difficulty, usedQuestionIds = [] }) {
    const used = new Set(usedQuestionIds);

    // Prefer the requested topic and difficulty.
    let available = getQuestionsFor(topic, difficulty)
        .filter((question) => !used.has(question.id));

    if (available.length > 0) {
        return pickRandom(available);
    }

    // If that difficulty is exhausted, stay on the same topic but use another
    // unused difficulty level.
    available = DIFFICULTIES
        .flatMap((level) => getQuestionsFor(topic, level))
        .filter((question) => !used.has(question.id));

    if (available.length > 0) {
        return pickRandom(available);
    }

    // Final fallback: any unused question in the full bank.
    // This still never repeats a question in the same session.
    available = getTopics()
        .flatMap((topicName) =>
            DIFFICULTIES.flatMap((level) => getQuestionsFor(topicName, level))
        )
        .filter((question) => !used.has(question.id));

    if (available.length === 0) {
        throw new Error(
            "No unused questions remain. Add more questions or reduce the interview length."
        );
    }

    return pickRandom(available);
}

module.exports = {
    DIFFICULTIES,
    getTopics,
    pickQuestion
};