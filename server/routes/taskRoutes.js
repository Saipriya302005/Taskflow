const express = require("express");
const {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
} = require("../controllers/taskController");
const protect = require("../middleware/auth");

const router = express.Router();

router.get("/projects/:projectId/tasks", protect, getTasks);
router.post("/projects/:projectId/tasks", protect, createTask);
router.put("/tasks/:id", protect, updateTask);
router.delete("/tasks/:id", protect, deleteTask);

module.exports = router;