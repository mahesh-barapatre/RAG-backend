const { GoogleGenAI } = require("@google/genai");
require("dotenv").config();

async function main() {
  // Initialize client with API key
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY, // must be valid Gemini key
  });

  try {
    const response = await ai.models.embedContent({
      model: "gemini-embedding-001",
      contents: "What is the meaning of life?",
    });

    console.log("Embedding vector:", response.embeddings);
  } catch (err) {
    console.error("Error generating embedding:", err);
  }
}

main();
