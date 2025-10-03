const { Tiktoken } = require("js-tiktoken/lite");
const o200k_base = require("js-tiktoken/ranks/o200k_base");

// Initialize tokenizer once
const enc = new Tiktoken(o200k_base);

function chunkText(text, chunkSize = 500, overlap = 50) {
  if (!text || typeof text !== "string") {
    throw new Error("Text must be a non-empty string");
  }
  if (typeof chunkSize !== "number" || typeof overlap !== "number") {
    throw new Error("chunkSize and overlap must be numbers");
  }
  if (chunkSize <= overlap) {
    throw new Error("chunkSize must be greater than overlap");
  }

  const tokens = enc.encode(text);
  console.log("🔹 Total tokens:", tokens.length);

  const chunks = [];
  let start = 0;

  while (start < tokens.length) {
    const end = Math.min(start + chunkSize, tokens.length);
    const chunkTokens = tokens.slice(start, end);

    let chunkDecoded = "";
    if (chunkTokens.length > 0) {
      chunkDecoded = enc.decode(chunkTokens);
      // Fallback if decode gives only whitespace
      if (!chunkDecoded.trim()) {
        chunkDecoded = chunkTokens.join(" ");
      }
    }

    chunks.push({
      chunkText: chunkDecoded,
      startToken: start,
      endToken: end,
    });

    start += chunkSize - overlap;
  }

  console.log("✅ Total chunks created:", chunks.length);
  // console.log(chunks);
  return chunks;
}

module.exports = { chunkText };
