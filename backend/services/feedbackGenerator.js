const { askGemini } = require("./geminiService");

async function generateFeedback(history) {

    const prompt = `
You are a Senior Technical Interviewer.

Below is the interview conversation.

${history}

Analyze the candidate.

Return ONLY valid JSON.

{
  "overallScore": 0,
  "technicalScore": 0,
  "communicationScore": 0,
  "problemSolvingScore": 0,
  "strengths": [
    ""
  ],
  "weaknesses": [
    ""
  ],
  "recommendations": [
    ""
  ],
  "hireDecision": ""
}

Do not return markdown.
Do not return explanation.
Return only JSON.
`;

    try {

        const response = await askGemini(prompt);

        // Remove markdown if Gemini returns ```json
        const clean = response
            .replace(/```json/g, "")
            .replace(/```/g, "")
            .trim();

        return JSON.parse(clean);

    } catch (err) {

        console.log(err);

        return {
            overallScore: 0,
            technicalScore: 0,
            communicationScore: 0,
            problemSolvingScore: 0,
            strengths: [],
            weaknesses: [],
            recommendations: [],
            hireDecision: "Unable to Evaluate"
        };

    }

}

module.exports = {
    generateFeedback
};