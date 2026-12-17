
const express = require("express");
const Todo = require("../models/todo");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

// CREATE TODO
router.post("/", authMiddleware, async (req, res) => {
  try {
    const newTodo = new Todo({
      title: req.body.title,
      description: req.body.description,
      user: req.user.userId
    });

    const savedTodo = await newTodo.save();

    res.status(201).json({
      message: "Todo added successfully!",
      todo: savedTodo
    });

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
});

// GET ALL TODOS - Only user's own todos
router.get("/", authMiddleware, async (req, res) => {
  try {
    const todos = await Todo.find({
      user: req.user.userId
    });

    res.status(200).json({
      message: "Todos fetched successfully!",
      todos: todos
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// UPDATE TODO - Only owner's todo
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const updatedTodo = await Todo.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.userId
      },
      {
        title: req.body.title,
        description: req.body.description,
        completed: req.body.completed
      },
      {
        returnDocument: "after",
        runValidators: true
      }
    );

    if (!updatedTodo) {
      return res.status(404).json({
        message: "Todo not found!"
      });
    }

    res.json({
      message: "Todo updated successfully!",
      todo: updatedTodo
    });

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
});

// DELETE TODO - Only owner's todo
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const deletedTodo = await Todo.findOneAndDelete({
      _id: req.params.id,
      user: req.user.userId
    });

    if (!deletedTodo) {
      return res.status(404).json({
        message: "Todo not found!"
      });
    }

    res.json({
      message: "Todo deleted successfully!"
    });

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
});

module.exports = router;
