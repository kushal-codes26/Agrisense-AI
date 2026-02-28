require("dotenv").config();
const express = require("express");
const cors = require("cors");
const multer = require("multer");

const app = express();
app.use(cors());

const detectDisease = require("./utils/aiClient");

// Multer storage config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage: storage });

// Test route
app.get("/", (req, res) => {
  res.send("Backend running 🚀");
});

// Detect route
app.post("/detect", upload.single("image"), async (req, res) => {
    const imagePath = req.file.path;
  
    try {
      const aiResult = await detectDisease(imagePath);
  
      res.json({
        message: "AI detection complete",
        result: aiResult,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "AI detection failed" });
    }
  });

app.listen(5000, () => {
  console.log("Server running on port 5000");
});