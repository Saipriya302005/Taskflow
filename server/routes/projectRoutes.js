const express = require("express");
const {
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
  addMember,
} = require("../controllers/projectController");
const protect = require("../middleware/auth");

const router = express.Router();

router.use(protect);

router.route("/").get(getProjects).post(createProject);
router.route("/:id").get(getProject).put(updateProject).delete(deleteProject);
router.post("/:id/members", addMember);

module.exports = router;