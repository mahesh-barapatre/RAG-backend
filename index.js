const express = require("express");
const expressWs = require("express-ws");
const multer = require("multer");
const path = require("path");
const { processPdf } = require("./processPdf");
require("dotenv").config();
const bodyParser = require("body-parser");
const cors = require("cors");
const WebSocket = require("ws");
const { createClient } = require("@deepgram/sdk");
// const { createClient, LiveTranscriptionEvents } = require("@deepgram/sdk");

const webSearchRouter = require("./routes/webSearch"); // <-- CommonJS import
const ragRouter = require("./routes/rag"); // <-- CommonJS import
// const transcriptRouter = require("./routes/transcript"); // <-- CommonJS import

const app = express();
app.use(express.static("public"));
// expressWs(app);

app.use(cors({ origin: "http://localhost:3000" }));
app.use(bodyParser.json());

// Mount all web search routes under /api
app.use("/api", webSearchRouter);
app.use("/api", ragRouter);
// app.use("/api", transcriptRouter);

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

// Upload endpoint
app.post("/upload", upload.single("pdf"), async (req, res) => {
  console.log("started");
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const filePath = path.join("uploads", req.file.filename);

    console.log("processPdf to be done");
    // ✅ Call processPdf here
    await processPdf(filePath, req.file.originalname);
    console.log("processPdf done");

    res.json({ message: "PDF uploaded and processed successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

app.listen(5000, () => console.log("Server running on http://localhost:5000"));
