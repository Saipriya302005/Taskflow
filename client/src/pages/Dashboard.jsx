import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import ProjectModal from "../components/ProjectModal";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

function Dashboard() {
  const { user, logout } = useAuth();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const { data } = await api.get("/projects");
        setProjects(data);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load projects");
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  const openCreate = () => {
    setEditingProject(null);
    setShowModal(true);
  };

  const openEdit = (project) => {
    setEditingProject(project);
    setShowModal(true);
  };

    const handleSaved = (saved) => {
    const isUpdate = projects.some((p) => p._id === saved._id);

    setProjects((prev) =>
      prev.some((p) => p._id === saved._id)
        ? prev.map((p) => (p._id === saved._id ? saved : p))
        : [saved, ...prev]
    );
    setShowModal(false);
    toast.success(isUpdate ? "Project updated" : "Project created");
  };

    const handleDelete = async (project) => {
    if (!window.confirm(`Delete "${project.title}"? This cannot be undone.`)) {
      return;
    }
    try {
      await api.delete(`/projects/${project._id}`);
      setProjects((prev) => prev.filter((p) => p._id !== project._id));
      toast.success("Project deleted");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not delete project");
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <header className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
        <h1 className="text-2xl font-bold">TaskFlow</h1>
        <div className="flex items-center gap-4">
          <span className="text-slate-300">Hi, {user.name}</span>
          <button
            onClick={logout}
            className="px-3 py-1 rounded bg-slate-700 hover:bg-slate-600"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Your projects</h2>
          <button
            onClick={openCreate}
            className="px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-sm font-medium"
          >
            + New project
          </button>
        </div>

        {loading && <p className="text-slate-400">Loading projects...</p>}

        {error && (
          <p className="text-sm text-red-400 bg-red-950 p-2 rounded">{error}</p>
        )}

        {!loading && !error && projects.length === 0 && (
          <p className="text-slate-400">No projects yet. Create your first one.</p>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => {
            const isOwner = project.owner === user._id;

            return (
              <div
                key={project._id}
                className="bg-slate-800 p-4 rounded-lg border border-slate-700"
              >
                <Link
  to={`/projects/${project._id}`}
  className="text-lg font-semibold hover:text-blue-400"
>
  {project.title}
</Link>
                <p className="text-sm text-slate-400 mt-1">
                  {project.description || "No description"}
                </p>
                <p className="text-xs text-slate-500 mt-3">
                  Created {new Date(project.createdAt).toLocaleDateString()}
                </p>

                {isOwner && (
                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() => openEdit(project)}
                      className="px-2 py-1 text-xs rounded bg-slate-700 hover:bg-slate-600"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(project)}
                      className="px-2 py-1 text-xs rounded bg-red-900 hover:bg-red-800"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>

      {showModal && (
        <ProjectModal
          project={editingProject}
          onClose={() => setShowModal(false)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}

export default Dashboard;