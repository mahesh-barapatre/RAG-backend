const { GoogleGenAI } = require("@google/genai");
const { Pinecone } = require("@pinecone-database/pinecone");
require("dotenv").config(); // load GEMINI_API_KEY from .env

const VECTOR_DIM = 1536;
const INDEX_NAME = "jarwiz";

// 🔹 Initialize Gemini + Pinecone
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const pinecone = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY,
  //   environment: "us-east1-aws",
});

const index = pinecone.Index(
  INDEX_NAME
  // ,

  //  {
  //   host: "https://jarwiz-l4dk818.svc.aped-4627-b74a.pinecone.io",
  // }
);

// 🔹 Helper: generate query embedding
async function generateQueryEmbedding(queryText) {
  const response = await ai.models.embedContent({
    model: "gemini-embedding-001",
    contents: queryText,
  });

  let embeddingArray = response.embeddings[0]?.values || response.embeddings[0];

  // Fix dimensions (truncate or pad)
  if (embeddingArray.length > VECTOR_DIM) {
    embeddingArray = embeddingArray.slice(0, VECTOR_DIM);
  } else if (embeddingArray.length < VECTOR_DIM) {
    embeddingArray = embeddingArray.concat(
      new Array(VECTOR_DIM - embeddingArray.length).fill(0)
    );
  }

  return embeddingArray;
}

// 🔹 Query Pinecone
async function queryPinecone(queryText, topK = 3) {
  // Get embedding for query
  const queryEmbedding = await generateQueryEmbedding(queryText);

  // Search in Pinecone
  const result = await index.query({
    vector: queryEmbedding,
    topK,
    includeMetadata: true, // get back chunkText etc.
  });

  return result.matches.map((match) => ({
    id: match.id,
    score: match.score,
    chunkText: match.metadata?.chunkText || "",
    metadata: match.metadata || {},
  }));
}

module.exports = { queryPinecone };
// Example usage
// (async () => {
//   const results = await queryPinecone(
//     "Explain the AI interview app project",
//     3
//   );
//   console.log("🔎 Query Results:", results);
// })();
