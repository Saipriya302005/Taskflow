import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios";

function ProjectBoard() {
  const { id } = useParams();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const { data } = await api.get(`/projects/${id}`);
        setProject(data);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load project");
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [id]);

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <header className="px-6 py-4 border-b border-slate-800">
        <Link to="/dashboard" className="text-blue-400 hover:underline text-sm">
          &larr; Back to projects
        </Link>
      </header>

      <main className="max-w-5xl mx-auto p-6">
        {loading && <p className="text-slate-400">Loading project...</p>}

        {error && (
          <p className="text-sm text-red-400 bg-red-950 p-2 rounded">{error}</p>
        )}

        {project && (
          <>
            <h1 className="text-2xl font-bold">{project.title}</h1>
            <p className="text-slate-400 mt-1">
              {project.description || "No description"}
            </p>
            <p className="text-sm text-slate-500 mt-2">
              Members: {project.members.map((m) => m.name).join(", ")}
            </p>

            <div className="mt-8 p-6 rounded-lg border border-dashed border-slate-700 text-slate-400 text-center">
              Task board coming next.
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default ProjectBoard;