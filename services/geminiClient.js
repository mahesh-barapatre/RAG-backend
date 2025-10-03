const { GoogleGenAI } = require("@google/genai");

const genAI = new GoogleGenAI(process.env.GEMINI_API_KEY);

async function askGemini(context, query) {
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
  });

  const prompt = `
  You are an AI assistant. Use the following context to answer the query.  

- Make the answer **relevant** and **clear**.  
- Always include a **citation with a working link** wherever needed after the info of that source.  
- Format the response in **Markdown** with:  
   - **Bold headings** for sections  
   - Bullet points for lists  
   - Line breaks (use blank lines between sections for readability)  
   - Hyperlinks in standard Markdown format: [title](url)  

Context:  
${context}  

Question:  
${query}  

Answer:

  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
  });
  console.log(response.text);
  return response.text;
}

module.exports = { askGemini };
