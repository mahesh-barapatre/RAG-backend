const fs = require("fs");
const pdfParse = require("pdf-parse");
const { chunkText } = require("./chunker");
const { getEmbeddings } = require("./embeddings");
const { storeChunks } = require("./pinecone");

async function processPdf(filePath, filename) {
  // 1️⃣ Read PDF file
  const pdfBuffer = fs.readFileSync(filePath);
  const pdfData = await pdfParse(pdfBuffer);
  console.log("third");

  // 2️⃣ Chunk text & attach filename
  const chunks = chunkText(pdfData.text, 500, 50);

  console.log("sec");
  // 3️⃣ Generate embeddings with Gemini
  const chunksWithEmbeddings = await getEmbeddings(chunks);

  console.log("first");
  // 4️⃣ Store in Pinecone
  await storeChunks(chunksWithEmbeddings);

  console.log(`Processed PDF "${filename}" and stored chunks in Pinecone`);
}

module.exports = { processPdf };
