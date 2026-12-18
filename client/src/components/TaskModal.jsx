import { useState } from "react";
import api from "../api/axios";

function TaskModal({ projectId, task, onClose, onSaved }) {
  const isEdit = Boolean(task);

  const [title, setTitle] = useState(task?.title || "");
  const [description, setDescription] = useState(task?.description || "");
  const [status, setStatus] = useState(task?.status || "todo");
  const [priority, setPriority] = useState(task?.priority || "medium");
  const [dueDate, setDueDate] = useState(
    task?.dueDate ? task.dueDate.slice(0, 10) : ""
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    const payload = {
      title,
      description,
      status,
      priority,
      dueDate: dueDate || null,
    };

    try {
      const { data } = isEdit
        ? await api.put(`/tasks/${task._id}`, payload)
        : await api.post(`/projects/${projectId}/tasks`, payload);
      onSaved(data);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full p-2 rounded bg-slate-700 text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-500";

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-slate-800 p-6 rounded-lg shadow-lg space-y-4"
      >
        <h2 className="text-xl font-bold text-white">
          {isEdit ? "Edit task" : "New task"}
        </h2>

        {error && (
          <p className="text-sm text-red-400 bg-red-950 p-2 rounded">{error}</p>
        )}

        <input
          type="text"
          placeholder="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className={inputClass}
        />

        <textarea
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className={inputClass}
        />

        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm text-slate-300">
            Status
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className={`${inputClass} mt-1`}
            >
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </label>

          <label className="text-sm text-slate-300">
            Priority
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className={`${inputClass} mt-1`}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>
        </div>

        <label className="block text-sm text-slate-300">
          Due date (optional)
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className={`${inputClass} mt-1`}
          />
        </label>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-2 rounded bg-slate-700 text-white hover:bg-slate-600"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-3 py-2 rounded bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default TaskModal;