
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const Note = require("./models/note");
const Todo = require("./models/todo");

const authRoutes = require("./routes/auth");
const authMiddleware = require("./middleware/auth");
const todoRoutes = require("./routes/todo");
const uploadRoutes = require("./routes/upload");

const app = express();
const PORT = 3000;

// Middleware
app.use(cors({
  origin: "http://localhost:5173"
}));

app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/todos", todoRoutes);
app.use("/api/upload", uploadRoutes);

// Uploaded images ko access karne ke liye
app.use("/uploads", express.static("uploads"));

// Home route
app.get("/", (req, res) => {
  res.send("Welcome to My Notes App Backend!");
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

// MongoDB connection
mongoose.connect("mongodb://127.0.0.1:27017/notes_app")
  .then(() => {
    console.log("MongoDB Connected Successfully!");

    app.listen(PORT, () => {
      console.log(
        `Server is running at http://localhost:${PORT}`
      );
    });
  })
  .catch((error) => {
    console.log("MongoDB Connection Error:", error);
  });
