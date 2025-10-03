const { Pinecone } = require("@pinecone-database/pinecone");

async function initPinecone() {
  const pc = new Pinecone({
    apiKey: process.env.PINECONE_API_KEY,
  });
  const index = pc.index("jarwiz");

  return index;
}

async function storeChunks(chunks) {
  const index = await initPinecone();

  console.log("mahesh");

  const vectors = chunks.map((chunk, idx) => ({
    id: `chunk-${idx}-${Date.now()}`,
    values: Array.isArray(chunk.embedding.values)
      ? chunk.embedding.values
      : chunk.embedding, // make sure this is a flat number array
    metadata: {
      chunkText: chunk.chunkText,
      startToken: chunk.startToken,
      endToken: chunk.endToken,
    },
  }));

  console.log(vectors);

  // Upsert vectors
  await index.upsert(vectors);
  console.log("✅ Chunks stored in Pinecone");
}

module.exports = { storeChunks };
