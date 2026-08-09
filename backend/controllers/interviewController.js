const interviewEngine = require("../services/interviewEngine");
const sessionManager = require("../services/sessionManager");
const feedbackGenerator = require("../services/feedbackGenerator");

async function interview(req, res) {
    try {
        const { sessionId, candidateId, message } = req.body;

        if (!sessionId) {
            return res.status(400).json({
                error: "sessionId is required"
            });
        }

        /*
          The frontend starts an interview by sending no `message`.
          An empty string is treated as an answer, not as a fresh interview.
        */
        const isStartingInterview =
            message === undefined || message === null;

        if (isStartingInterview) {
            const session = interviewEngine.startInterview(candidateId);

            if (!session) {
                return res.status(404).json({
                    error: "Candidate not found"
                });
            }

            sessionManager.createSession(sessionId, session);

            return res.json({
                done: false,
                reply: session.questions[0].text
            });
        }

        const session = sessionManager.getSession(sessionId);

        if (!session) {
            return res.status(404).json({
                error: "Invalid session"
            });
        }

        const currentQuestion = session.questions[session.currentQuestion];

        if (!currentQuestion) {
            return res.status(500).json({
                error: "Interview session is missing its current question"
            });
        }

        session.history.push({
            question: currentQuestion.text,
            answer: String(message),
            topic: currentQuestion.topic,
            difficulty: currentQuestion.difficulty
        });

        const nextQuestion = interviewEngine.moveToNextQuestion(
            session,
            String(message)
        );

        if (!nextQuestion) {
            const feedback = await feedbackGenerator.generateFeedback(
                JSON.stringify(session.history)
            );

            sessionManager.deleteSession(sessionId);

            return res.json({
                done: true,
                reply: "🎉 Interview Completed!",
                feedback
            });
        }

        sessionManager.updateSession(sessionId, session);

        return res.json({
            done: false,
            reply: nextQuestion.text
        });
    } catch (error) {
        console.error("Interview error:", error);

        return res.status(500).json({
            error: error.message || "Unable to continue the interview"
        });
    }
}

module.exports = {
    interview
};