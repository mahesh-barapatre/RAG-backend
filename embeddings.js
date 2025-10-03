const { GoogleGenAI } = require("@google/genai");
require("dotenv").config(); // load GEMINI_API_KEY from .env

const VECTOR_DIM = 1536; // Pinecone index dimension

async function getEmbeddings(chunks) {
  console.log("API KEY:", process.env.GEMINI_API_KEY);

  // Initialize the Gemini client
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
  });

  const embeddings = [];

  for (const chunk of chunks) {
    try {
      const response = await ai.models.embedContent({
        model: "gemini-embedding-001",
        contents: chunk.chunkText,
      });

      // Extract embedding
      let embedding = response.embeddings[0]?.values || response.embeddings[0];

      // Ensure it matches 1536-dim
      if (embedding.length > VECTOR_DIM) {
        embedding = embedding.slice(0, VECTOR_DIM); // truncate if too long
      } else if (embedding.length < VECTOR_DIM) {
        embedding = embedding.concat(
          new Array(VECTOR_DIM - embedding.length).fill(0)
        ); // pad with zeros if too short
      }

      embeddings.push({
        ...chunk,
        // embedding: response.embeddings[0], // embedding vector
        embedding: embedding,
      });
    } catch (err) {
      console.error("❌ Error embedding chunk:", err);
      throw err; // or handle error gracefully
    }
  }

  return embeddings;
}

module.exports = { getEmbeddings };
