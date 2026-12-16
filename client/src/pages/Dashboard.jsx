import { useAuth } from "../context/AuthContext";

function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-900 text-white p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">TaskFlow</h1>
        <button
          onClick={logout}
          className="px-3 py-1 rounded bg-slate-700 hover:bg-slate-600"
        >
          Logout
        </button>
      </div>
      <p className="mt-6 text-slate-300">Welcome, {user.name}</p>
    </div>
  );
}

export default Dashboard;