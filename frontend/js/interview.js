const chatBox = document.getElementById("chatBox");
const sendBtn = document.getElementById("sendBtn");
const answerInput = document.getElementById("answer");
const feedbackBox = document.getElementById("feedbackBox");

const candidateName = document.getElementById("candidateName");
const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");

const sessionId = localStorage.getItem("sessionId");
const candidateId = localStorage.getItem("candidateId");

candidateName.innerText = candidateId;

let interviewDone = false;
let questionNumber = 1;

function scrollBottom(){

    requestAnimationFrame(()=>{

        chatBox.scrollTo({

            top:chatBox.scrollHeight,

            behavior:"smooth"

        });

    });

}

function updateProgress() {

    progressText.innerText = `Question ${questionNumber} / 8`;

    progressFill.style.width = `${(questionNumber / 8) * 100}%`;

}

function addAIMessage(message) {

    const div = document.createElement("div");

    div.className = "aiMessage";

    div.innerHTML = `<strong>🤖 AI Interviewer</strong><br><br>${message}`;

    chatBox.appendChild(div);

    scrollBottom();

}

function addUserMessage(message) {

    const div = document.createElement("div");

    div.className = "userMessage";

    div.innerHTML = `<strong>You</strong><br><br>${message}`;

    chatBox.appendChild(div);

    scrollBottom();

}

async function startInterview() {

    addAIMessage("Preparing your personalized interview...");

    try {

        const response = await fetch("http://localhost:3000/api/interview", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                sessionId,
                candidateId
            })

        });

        const data = await response.json();

        chatBox.removeChild(chatBox.lastElementChild);

        updateProgress();

        addAIMessage(data.reply);

    }

    catch (err) {

        addAIMessage("Unable to connect with server.");

    }

}

startInterview();

sendBtn.addEventListener("click", async () => {

    if (interviewDone) return;

    const answer = answerInput.value.trim();

    if (!answer) return;

    addUserMessage(answer);

    answerInput.value = "";

    sendBtn.disabled = true;

    try {

        const response = await fetch("http://localhost:3000/api/interview", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                sessionId,

                candidateId,

                message: answer

            })

        });

        const data = await response.json();

        if (data.done) {

            interviewDone = true;

            sendBtn.disabled = true;

            answerInput.disabled = true;

            feedbackBox.style.display = "block";

            feedbackBox.innerHTML = `
<h1>🎉 Interview Report</h1>

<div class="scoreCard">

<div class="scoreBox">

<h4>Overall</h4>

<h2>${data.feedback.overallScore}</h2>

<div class="progress">

<div style="width:${data.feedback.overallScore}%"></div>

</div>

</div>

<div class="scoreBox">

<h4>Technical</h4>

<h2>${data.feedback.technicalScore}</h2>

<div class="progress">

<div style="width:${data.feedback.technicalScore}%"></div>

</div>

</div>

<div class="scoreBox">

<h4>Communication</h4>

<h2>${data.feedback.communicationScore}</h2>

<div class="progress">

<div style="width:${data.feedback.communicationScore}%"></div>

</div>

</div>

<div class="scoreBox">

<h4>Problem Solving</h4>

<h2>${data.feedback.problemSolvingScore}</h2>

<div class="progress">

<div style="width:${data.feedback.problemSolvingScore}%"></div>

</div>

</div>

</div>

<h2>⭐ Strengths</h2>

<ul class="feedbackList">

${data.feedback.strengths.map(s=>`<li>✅ ${s}</li>`).join("")}

</ul>

<h2>⚠ Weaknesses</h2>

<ul class="feedbackList">

${data.feedback.weaknesses.map(s=>`<li>❌ ${s}</li>`).join("")}

</ul>

<h2>📚 Recommendations</h2>

<ul class="feedbackList">

${data.feedback.recommendations.map(s=>`<li>👉 ${s}</li>`).join("")}

</ul>

<h2 style="margin-top:20px;color:#8b5cf6">

${data.feedback.hireDecision}

</h2>
`;

            return;

        }

        questionNumber++;

        updateProgress();

        addAIMessage(data.reply);

    }

    catch (err) {

        addAIMessage("Server Error.");

    }

    sendBtn.disabled = false;

});