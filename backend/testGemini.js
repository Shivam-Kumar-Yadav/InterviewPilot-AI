require("dotenv").config();

const { askGemini } = require("./services/geminiService");

async function test() {
    const reply = await askGemini("Reply with only: Hello Shivam");
    console.log(reply);
}

test();