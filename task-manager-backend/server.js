
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const Note = require("./models/note");
const authRoutes = require("./routes/auth");
const authMiddleware = require("./middleware/auth");
const todoRoutes = require("./routes/todo");
const uploadRoutes = require("./routes/upload");

const app = express();

const PORT = process.env.PORT || 3000;
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/notes_app";

const allowedOrigins = (
  process.env.FRONTEND_URL || "http://localhost:5173"
)
  .split(",")
  .map((origin) => origin.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("CORS: Origin not allowed"));
    }
  })
);

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/todos", todoRoutes);
app.use("/api/upload", uploadRoutes);

// Uploaded images
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);

// Home route
app.get("/", (req, res) => {
  res.send("Welcome to MERN Task Manager Backend!");
});

// Get all notes
app.get("/api/notes", authMiddleware, async (req, res) => {
  try {
    const notes = await Note.find({
      user: req.user.userId
    });

    res.json({
      message: "Notes fetched successfully!",
      notes
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// Add note
app.post("/api/notes", authMiddleware, async (req, res) => {
  try {
    const newNote = new Note({
      title: req.body.title,
      content: req.body.content,
      user: req.user.userId
    });

    const savedNote = await newNote.save();

    res.status(201).json({
      message: "Note added successfully!",
      note: savedNote
    });
  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
});

// Update note
app.put("/api/notes/:id", authMiddleware, async (req, res) => {
  try {
    const updatedNote = await Note.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.userId
      },
      {
        title: req.body.title,
        content: req.body.content
      },
      {
        returnDocument: "after",
        runValidators: true
      }
    );

    if (!updatedNote) {
      return res.status(404).json({
        message: "Note not found!"
      });
    }

    res.json({
      message: "Note updated successfully!",
      note: updatedNote
    });
  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
});

// Delete note
app.delete("/api/notes/:id", authMiddleware, async (req, res) => {
  try {
    const deletedNote = await Note.findOneAndDelete({
      _id: req.params.id,
      user: req.user.userId
    });

    if (!deletedNote) {
      return res.status(404).json({
        message: "Note not found!"
      });
    }

    res.json({
      message: "Note deleted successfully!"
    });
  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
});

// Start server after MongoDB connection
async function startServer() {
  try {
    await mongoose.connect(MONGO_URI);

    console.log("MongoDB Connected Successfully!");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("MongoDB Connection Error:", error.message);
    process.exit(1);
  }
}

startServer();
