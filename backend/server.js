require("dotenv").config();
const express = require("express");
const cors = require("cors");
const interviewRoute = require("./routes/interview");
const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/interview", interviewRoute);

app.get("/", (req, res) => {
    res.send("InterviewPilot AI Backend Running 🚀");
});

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
