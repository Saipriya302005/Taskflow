const Task = require("../models/Task");
const Project = require("../models/Project");

const isMember = (project, userId) =>
  project.members.some((m) => m.toString() === userId.toString());

const errorStatus = (err) => (err.name === "ValidationError" ? 400 : 500);

// Create a task in a project
exports.createTask = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    if (!isMember(project, req.user._id)) {
      return res.status(403).json({ message: "Not a member of this project" });
    }

    const { title, description, status, priority, dueDate } = req.body;

    if (!title) {
      return res.status(400).json({ message: "Title is required" });
    }

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      dueDate,
      project: project._id,
      createdBy: req.user._id,
    });

    res.status(201).json(task);
  } catch (err) {
    res.status(errorStatus(err)).json({ message: err.message });
  }
};

// List tasks of a project
exports.getTasks = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    if (!isMember(project, req.user._id)) {
      return res.status(403).json({ message: "Not a member of this project" });
    }

    const tasks = await Task.find({ project: project._id }).sort({
      createdAt: -1,
    });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update a task
exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const project = await Project.findById(task.project);

    if (!project || !isMember(project, req.user._id)) {
      return res.status(403).json({ message: "Not a member of this project" });
    }

    const fields = ["title", "description", "status", "priority", "dueDate"];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) task[f] = req.body[f];
    });

    await task.save();
    res.json(task);
  } catch (err) {
    res.status(errorStatus(err)).json({ message: err.message });
  }
};

// Delete a task
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const project = await Project.findById(task.project);

    if (!project || !isMember(project, req.user._id)) {
      return res.status(403).json({ message: "Not a member of this project" });
    }

    await task.deleteOne();
    res.json({ message: "Task deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};