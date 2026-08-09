const test = require("node:test");
const assert = require("node:assert/strict");
const engine = require("../services/interviewEngine");
const { offlineFeedback } = require("../services/feedbackGenerator");
test("starts a resilient offline-capable interview", async () => {
    const session = await engine.startInterview("cand-001");
    assert.equal(session.candidate.member.name, "Sarah Johnson");
    assert.equal(session.questions.length, 1);
    assert.ok(session.questions[0].text);
});
test("offline feedback returns presentation-safe scores", () => {
    const report = offlineFeedback([{ answer: "I would design an API with a database index and explain the trade-offs with an example." }]);
    assert.ok(report.overallScore >= 0 && report.overallScore <= 100);
    assert.equal(report.source, "offline");
});
