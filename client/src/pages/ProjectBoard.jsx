import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import TaskBoard from "../components/TaskBoard";

function ProjectBoard() {
  const { id } = useParams();
  const { user } = useAuth();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [memberEmail, setMemberEmail] = useState("");
  const [memberError, setMemberError] = useState("");
  const [memberMsg, setMemberMsg] = useState("");
  const [adding, setAdding] = useState(false);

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

  const handleAddMember = async (e) => {
    e.preventDefault();
    setMemberError("");
    setMemberMsg("");
    setAdding(true);
    try {
      const { data } = await api.post(`/projects/${id}/members`, {
        email: memberEmail,
      });
      setProject(data);
      setMemberEmail("");
      setMemberMsg("Member added");
    } catch (err) {
      setMemberError(err.response?.data?.message || "Could not add member");
    } finally {
      setAdding(false);
    }
  };

  const isOwner = project && project.owner === user._id;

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

            <section className="mt-6">
              <h2 className="text-sm font-semibold text-slate-300 mb-2">
                Members
              </h2>

              <div className="flex flex-wrap gap-2">
                {project.members.map((m) => (
                  <span
                    key={m._id}
                    title={m.email}
                    className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-sm"
                  >
                    {m.name}
                    {m._id === project.owner ? " (owner)" : ""}
                  </span>
                ))}
              </div>

              {isOwner && (
                <form
                  onSubmit={handleAddMember}
                  className="flex flex-col sm:flex-row gap-2 mt-3 max-w-md"
                >
                  <input
                    type="email"
                    placeholder="Friend's email"
                    value={memberEmail}
                    onChange={(e) => setMemberEmail(e.target.value)}
                    required
                    className="flex-1 p-2 rounded bg-slate-800 border border-slate-700 text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="submit"
                    disabled={adding}
                    className="px-3 py-2 rounded bg-blue-600 hover:bg-blue-700 text-sm font-medium disabled:opacity-50"
                  >
                    {adding ? "Adding..." : "Add member"}
                  </button>
                </form>
              )}

              {memberError && (
                <p className="text-sm text-red-400 mt-2">{memberError}</p>
              )}
              {memberMsg && (
                <p className="text-sm text-green-400 mt-2">{memberMsg}</p>
              )}
            </section>

            <div className="mt-8">
              <TaskBoard projectId={project._id} />
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default ProjectBoard;