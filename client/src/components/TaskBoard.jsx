import { useEffect, useState } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import api from "../api/axios";
import TaskModal from "./TaskModal";
import toast from "react-hot-toast";

const COLUMNS = [
  { key: "todo", label: "To Do" },
  { key: "in-progress", label: "In Progress" },
  { key: "done", label: "Done" },
];

const PRIORITY_STYLES = {
  low: "bg-green-900 text-green-300",
  medium: "bg-yellow-900 text-yellow-300",
  high: "bg-red-900 text-red-300",
};
const isOverdue = (task) => {
  if (!task.dueDate || task.status === "done") return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(task.dueDate) < today;
};
function TaskBoard({ projectId }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const { data } = await api.get(`/projects/${projectId}/tasks`);
        setTasks(data);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load tasks");
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, [projectId]);

  const openCreate = () => {
    setEditingTask(null);
    setShowModal(true);
  };

  const openEdit = (task) => {
    setEditingTask(task);
    setShowModal(true);
  };

      const handleSaved = (saved) => {
    const isUpdate = tasks.some((t) => t._id === saved._id);

    setTasks((prev) =>
      prev.some((t) => t._id === saved._id)
        ? prev.map((t) => (t._id === saved._id ? saved : t))
        : [saved, ...prev]
    );
    setShowModal(false);
    toast.success(isUpdate ? "Task updated" : "Task created");
  };

    const handleDelete = async (task) => {
    if (!window.confirm(`Delete task "${task.title}"?`)) return;
    try {
      await api.delete(`/tasks/${task._id}`);
      setTasks((prev) => prev.filter((t) => t._id !== task._id));
      toast.success("Task deleted");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not delete task");
    }
  };

  const handleDragEnd = async (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId) return;

    const newStatus = destination.droppableId;
    const previous = tasks;

    setTasks((prev) =>
      prev.map((t) =>
        t._id === draggableId ? { ...t, status: newStatus } : t
      )
    );

    try {
      await api.put(`/tasks/${draggableId}`, { status: newStatus });
    } catch (err) {
      setTasks(previous);
            toast.error(err.response?.data?.message || "Could not move task");
    }
  };

  const clearFilters = () => {
    setSearch("");
    setPriorityFilter("all");
  };

  const query = search.trim().toLowerCase();
  const filtersActive = query !== "" || priorityFilter !== "all";

  const visibleTasks = tasks.filter((t) => {
    const matchesSearch =
      !query ||
      t.title.toLowerCase().includes(query) ||
      (t.description || "").toLowerCase().includes(query);
    const matchesPriority =
      priorityFilter === "all" || t.priority === priorityFilter;
    return matchesSearch && matchesPriority;
  });

  if (loading) return <p className="text-slate-400">Loading tasks...</p>;

  if (error) {
    return (
      <p className="text-sm text-red-400 bg-red-950 p-2 rounded">{error}</p>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Tasks</h2>
        <button
          onClick={openCreate}
          className="px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-sm font-medium"
        >
          + Add task
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <input
          type="text"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 p-2 rounded bg-slate-800 border border-slate-700 text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-500"
        />

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="p-2 rounded bg-slate-800 border border-slate-700 text-white outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>

        {filtersActive && (
          <button
            onClick={clearFilters}
            className="px-3 py-2 rounded bg-slate-700 hover:bg-slate-600 text-sm"
          >
            Clear
          </button>
        )}
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="grid gap-4 md:grid-cols-3">
          {COLUMNS.map((col) => {
            const columnTasks = visibleTasks.filter(
              (t) => t.status === col.key
            );

            return (
              <div
                key={col.key}
                className="bg-slate-800/60 rounded-lg p-3 border border-slate-700"
              >
                <h3 className="font-semibold mb-3 flex items-center justify-between">
                  {col.label}
                  <span className="text-xs text-slate-400">
                    {columnTasks.length}
                  </span>
                </h3>

                <Droppable droppableId={col.key}>
                  {(dropProvided, dropSnapshot) => (
                    <div
                      ref={dropProvided.innerRef}
                      {...dropProvided.droppableProps}
                      className={`min-h-[100px] rounded transition-colors ${
                        dropSnapshot.isDraggingOver ? "bg-slate-700/50" : ""
                      }`}
                    >
                      {columnTasks.length === 0 &&
                        !dropSnapshot.isDraggingOver && (
                          <p className="text-sm text-slate-500">
                            {filtersActive ? "No matching tasks" : "No tasks"}
                          </p>
                        )}

                      {columnTasks.map((task, index) => (
                        <Draggable
                          key={task._id}
                          draggableId={task._id}
                          index={index}
                        >
                          {(dragProvided, dragSnapshot) => (
                            <div
                              ref={dragProvided.innerRef}
                              {...dragProvided.draggableProps}
                              {...dragProvided.dragHandleProps}
                              className={`bg-slate-800 p-3 rounded border mb-3 ${
  dragSnapshot.isDragging
    ? "border-blue-500 shadow-lg"
    : isOverdue(task)
    ? "border-red-700"
    : "border-slate-700"
}`}
                            >
                              <p className="font-medium">{task.title}</p>
                              {task.description && (
                                <p className="text-sm text-slate-400 mt-1">
                                  {task.description}
                                </p>
                              )}
                              <div className="flex items-center gap-2 mt-2 text-xs">
                                <span
                                  className={`px-2 py-0.5 rounded ${PRIORITY_STYLES[task.priority]}`}
                                >
                                  {task.priority}
                                </span>
                                {task.dueDate && (
  <span
    className={
      isOverdue(task)
        ? "text-red-400 font-medium"
        : "text-slate-400"
    }
  >
    {isOverdue(task) ? "Overdue: " : "Due "}
    {new Date(task.dueDate).toLocaleDateString()}
  </span>
)}
                              </div>

                              <div className="flex gap-2 mt-3">
                                <button
                                  onClick={() => openEdit(task)}
                                  className="px-2 py-1 text-xs rounded bg-slate-700 hover:bg-slate-600"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => handleDelete(task)}
                                  className="px-2 py-1 text-xs rounded bg-red-900 hover:bg-red-800"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}

                      {dropProvided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}
        </div>
      </DragDropContext>

      {showModal && (
        <TaskModal
          projectId={projectId}
          task={editingTask}
          onClose={() => setShowModal(false)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}

export default TaskBoard;