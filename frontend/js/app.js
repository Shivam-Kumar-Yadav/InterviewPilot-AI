const button = document.getElementById("startBtn");

button.addEventListener("click", async () => {

    const candidateId =
        document.getElementById("candidateId").value;

    if (!candidateId) {

        alert("Enter Candidate ID");

        return;

    }

    const sessionId =
        crypto.randomUUID();

    localStorage.setItem(
        "sessionId",
        sessionId
    );

    localStorage.setItem(
        "candidateId",
        candidateId
    );

    window.location =
        "interview.html";

});