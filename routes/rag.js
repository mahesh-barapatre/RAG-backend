const express = require("express");
const axios = require("axios");
const { queryPinecone } = require("../services/query");
const { askGemini } = require("../services/geminiClient");
const { GoogleGenAI } = require("@google/genai");

const router = express.Router();

// LLM Embedding client
// const ai = new GoogleGenAI({
//     apiKey: process.env.GEMINI_API_KEY,
//   });
// const embedModel = ai.getGenerativeModel({ model: "models/embedding-001" });

// POST /api/rag-query
router.post("/rag-query", async (req, res) => {
  const { query } = req.body;
  if (!query) return res.status(400).json({ error: "Query is required" });

  try {
    // 1️⃣ Embed the user query
    // const embeddingResp = await embedModel.embedContent(query);
    // const queryEmbedding = embeddingResp.embedding.values;

    // 2️⃣ Get top chunks from Pinecone
    const pineconeResults = await queryPinecone(query, 2);

    // 3️⃣ Get top web results from Serper
    const webResp = await axios.post(
      "https://google.serper.dev/search",
      { q: query },
      {
        headers: {
          "X-API-KEY": process.env.SERPER_API_KEY,
          "Content-Type": "application/json",
        },
      }
    );

    const webResults = (webResp.data.organic || []).slice(0, 3).map((r) => ({
      title: r.title,
      snippet: r.snippet,
      link: r.link,
    }));

    // 4️⃣ Merge both contexts
    const combinedContext = `
    --- PDF Context ---
    ${pineconeResults.map((c) => c.chunkText).join("\n")}

    --- Web Context ---
    ${webResults
      .map((r) => `${r.title}: ${r.snippet}; link:${r.link}`)
      .join("\n")}
    `;

    // 5️⃣ Ask Gemini with merged context
    const finalAnswer = await askGemini(combinedContext, query);

    res.json({
      query,
      pdfChunks: pineconeResults,
      webResults,
      answer: finalAnswer,
    });
  } catch (err) {
    console.error("❌ Error in RAG query:", err.message);
    res.status(500).json({ error: "RAG query failed" });
  }
});

module.exports = router;
