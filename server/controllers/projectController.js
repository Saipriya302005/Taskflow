const Project = require("../models/Project");
const Task = require("../models/Task");
const User = require("../models/User");

// Create a project
exports.createProject = async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title) {
      return res.status(400).json({ message: "Title is required" });
    }

    const project = await Project.create({
      title,
      description,
      owner: req.user._id,
      members: [req.user._id],
    });

    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// List my projects
exports.getProjects = async (req, res) => {
  try {
    const projects = await Project.find({ members: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// Get a single project (members only)
exports.getProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id).populate(
      "members",
      "name email"
    );

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    const isMember = project.members.some(
      (m) => m._id.toString() === req.user._id.toString()
    );
    if (!isMember) {
      return res.status(403).json({ message: "Not a member of this project" });
    }

    res.json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// Update a project (owner only)
exports.updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the owner can update" });
    }

    if (req.body.title) project.title = req.body.title;
    if (req.body.description !== undefined) {
      project.description = req.body.description;
    }

    await project.save();
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete a project (owner only)
exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the owner can delete" });
    }
    await Task.deleteMany({ project: project._id });
    await project.deleteOne();
    res.json({ message: "Project deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// Add a member by email (owner only)
exports.addMember = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    if (project.owner.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "Only the owner can add members" });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });

    if (!user) {
      return res.status(404).json({ message: "No user found with that email" });
    }

    const already = project.members.some(
      (m) => m.toString() === user._id.toString()
    );
    if (already) {
      return res.status(400).json({ message: "User is already a member" });
    }

    project.members.push(user._id);
    await project.save();

    const updated = await Project.findById(project._id).populate(
      "members",
      "name email"
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};