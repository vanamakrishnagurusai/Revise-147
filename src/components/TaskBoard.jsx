import { useEffect, useState } from "react";
import { completeTask, createTask, deleteTask, getTasks, updateTask } from "../services/api";
import { formatDate } from "../utils/schedule";

const blankTask = (today) => ({
  title: "",
  description: "",
  dueDate: today,
  priority: "Medium",
  category: "General",
  estimatedMinutes: 30,
  notes: ""
});

export default function TaskBoard({ today, onlyToday = false }) {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(null);
  const [status, setStatus] = useState("");

  const load = async () => {
    try {
      const result = await getTasks(onlyToday ? { dueDate: today } : {});
      setTasks(result.tasks);
    } catch (error) {
      setStatus(error.message || "Unable to load tasks.");
    }
  };

  useEffect(() => {
    load();
  }, [today, onlyToday]);

  const update = (e) => setForm((curr) => ({ ...curr, [e.target.name]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    try {
      const result = form._id ? await updateTask(form._id, form) : await createTask(form);
      setTasks((curr) =>
        form._id
          ? curr.map((task) => (task._id === result.task._id ? result.task : task))
          : [...curr, result.task]
      );
      setForm(null);
      setStatus("");
    } catch (error) {
      setStatus(error.message || "Unable to save this task.");
    }
  };

  const toggle = async (task) => {
    try {
      const result = await completeTask(task._id, !task.completed);
      setTasks((curr) => curr.map((item) => (item._id === result.task._id ? result.task : item)));
    } catch (error) {
      setStatus(error.message || "Unable to update this task.");
    }
  };

  const remove = async (task) => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    try {
      await deleteTask(task._id);
      setTasks((curr) => curr.filter((item) => item._id !== task._id));
    } catch (error) {
      setStatus(error.message || "Unable to delete this task.");
    }
  };

  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <div className="bg-surface-container-lowest border border-surface-container-highest rounded-2xl p-space-lg shadow-sm flex flex-col gap-space-md">
      {/* Header */}
      <div className="flex items-center justify-between pb-space-xs border-b border-surface-container-highest">
        <div className="flex items-center gap-space-xs">
          <span className="material-symbols-outlined text-secondary text-[20px]">check_circle</span>
          <div>
            <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">
              {onlyToday ? "Today's Task Backlog" : "Tasks Backlog"}
            </h3>
            <span className="font-label-xs text-label-xs text-on-surface-variant font-mono">
              {completedCount} of {tasks.length} completed
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setForm(blankTask(today))}
          className="h-8 px-space-sm bg-surface-container-high hover:bg-surface-variant text-on-surface font-body-sm text-body-sm font-medium rounded-lg transition-colors flex items-center gap-1"
        >
          <span className="material-symbols-outlined text-[16px]">add</span>
          <span>Add Task</span>
        </button>
      </div>

      {status && (
        <div className="p-space-xs bg-error-container/30 border border-error/20 rounded-lg text-error font-body-sm text-label-xs">
          {status}
        </div>
      )}

      {/* Task Creation / Edit Form Modal */}
      {form && (
        <form onSubmit={save} className="bg-surface p-space-md rounded-xl border border-primary/30 flex flex-col gap-space-sm shadow-md animate-fade-in">
          <h4 className="font-headline-sm text-body-md font-bold text-primary">
            {form._id ? "Edit Task" : "Create New Execution Task"}
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
            <div className="flex flex-col gap-1 sm:col-span-2">
              <label className="font-label-xs text-label-xs uppercase tracking-wider text-outline font-semibold">
                Title
              </label>
              <input
                name="title"
                value={form.title}
                onChange={update}
                placeholder="Task title..."
                required
                maxLength="120"
                className="h-9 px-space-sm bg-surface-container-low border border-surface-container-highest rounded-lg text-body-sm text-on-surface focus:outline-none focus:border-primary"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-label-xs text-label-xs uppercase tracking-wider text-outline font-semibold">
                Due Date
              </label>
              <input
                name="dueDate"
                type="date"
                value={form.dueDate}
                onChange={update}
                required
                className="h-9 px-space-sm bg-surface-container-low border border-surface-container-highest rounded-lg text-body-sm text-on-surface"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-label-xs text-label-xs uppercase tracking-wider text-outline font-semibold">
                Priority
              </label>
              <select
                name="priority"
                value={form.priority}
                onChange={update}
                className="h-9 px-space-sm bg-surface-container-low border border-surface-container-highest rounded-lg text-body-sm text-on-surface"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-label-xs text-label-xs uppercase tracking-wider text-outline font-semibold">
                Category
              </label>
              <input
                name="category"
                value={form.category}
                onChange={update}
                placeholder="e.g. System Design, Coding"
                className="h-9 px-space-sm bg-surface-container-low border border-surface-container-highest rounded-lg text-body-sm text-on-surface"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-label-xs text-label-xs uppercase tracking-wider text-outline font-semibold">
                Est. Minutes
              </label>
              <input
                name="estimatedMinutes"
                type="number"
                min="1"
                max="1440"
                value={form.estimatedMinutes}
                onChange={update}
                className="h-9 px-space-sm bg-surface-container-low border border-surface-container-highest rounded-lg text-body-sm text-on-surface"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-space-xs pt-space-xs">
            <button
              type="button"
              onClick={() => setForm(null)}
              className="px-space-md h-8 bg-surface-container-high text-on-surface rounded-lg font-body-sm text-body-sm font-medium hover:bg-surface-variant transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-space-md h-8 bg-primary text-on-primary rounded-lg font-body-sm text-body-sm font-medium hover:bg-primary-container transition-colors shadow-sm"
            >
              {form._id ? "Save Task" : "Create Task"}
            </button>
          </div>
        </form>
      )}

      {/* Task List */}
      <div className="flex flex-col gap-space-xs">
        {tasks.length === 0 ? (
          <div className="p-space-md text-center text-body-sm text-on-surface-variant">
            {onlyToday ? "No tasks planned for today." : "No execution tasks in backlog."}
          </div>
        ) : (
          tasks.map((task) => (
            <div
              key={task._id}
              className={`p-space-sm rounded-xl border flex items-center justify-between gap-space-sm transition-all ${
                task.completed
                  ? "bg-surface-container-low/40 border-surface-container-highest opacity-70"
                  : "bg-surface-container-lowest border-surface-container-highest hover:shadow-sm"
              }`}
            >
              <div className="flex items-center gap-space-sm min-w-0">
                <button
                  type="button"
                  onClick={() => toggle(task)}
                  className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                    task.completed
                      ? "bg-secondary text-on-secondary"
                      : "bg-surface-container-high text-on-surface-variant hover:bg-secondary-container"
                  }`}
                >
                  <span className="material-symbols-outlined text-[14px]">
                    {task.completed ? "check" : "radio_button_unchecked"}
                  </span>
                </button>

                <div className="flex flex-col min-w-0">
                  <span
                    className={`font-body-sm font-semibold truncate ${
                      task.completed ? "line-through text-on-surface-variant" : "text-on-surface"
                    }`}
                  >
                    {task.title}
                  </span>
                  <span className="font-label-xs text-label-xs text-on-surface-variant font-mono">
                    {task.category || "General"} • {task.estimatedMinutes} min •{" "}
                    {task.dueDate === today ? "Due Today" : formatDate(task.dueDate)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-space-xs shrink-0">
                <span
                  className={`px-space-xs py-0.5 rounded font-label-xs text-[10px] font-bold uppercase ${
                    task.priority === "High"
                      ? "bg-tertiary-fixed text-on-tertiary-fixed-variant"
                      : task.priority === "Medium"
                      ? "bg-primary-fixed text-on-primary-fixed-variant"
                      : "bg-secondary-container/40 text-on-secondary-container"
                  }`}
                >
                  {task.priority}
                </span>

                <button
                  type="button"
                  onClick={() => setForm(task)}
                  className="p-1 text-on-surface-variant hover:text-on-surface"
                >
                  <span className="material-symbols-outlined text-[16px]">edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => remove(task)}
                  className="p-1 text-on-surface-variant hover:text-error"
                >
                  <span className="material-symbols-outlined text-[16px]">delete</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
