const express = require("express");
const axios = require("axios");

const router = express.Router();

// POST /api/search-web
router.post("/search-web", async (req, res) => {
  const { query } = req.body;

  if (!query) {
    return res.status(400).json({ error: "Query is required" });
  }

  try {
    const response = await axios.post(
      "https://google.serper.dev/search",
      { q: query },
      {
        headers: {
          "X-API-KEY": process.env.SERPER_API_KEY, // put your Serper key in .env
          "Content-Type": "application/json",
        },
      }
    );

    // Extract top results (title, snippet, link)
    const results = response.data.organic.map((r) => ({
      title: r.title,
      snippet: r.snippet,
      link: r.link,
    }));

    res.json({ results });
  } catch (err) {
    console.error("❌ Error fetching search results:", err.message);
    res.status(500).json({ error: "Failed to fetch search results" });
  }
});

module.exports = router;
