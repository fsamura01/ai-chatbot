import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import OpenAI from "openai";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});


const messages = [
  { role: "system", content: "You are a helpful assistant." }
];

app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    messages.push({ role: "user", content: message });

    const response = await client.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: messages,
    });

    res.json({
      reply: response.choices[0].message.content,
    });

    messages.push({ role: "assistant", content: response.choices[0].message.content });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});