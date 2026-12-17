
import { useEffect, useState, useRef } from "react";
import axios from "axios";
import api from "./api";
import ImageUpload from "./ImageUpload";

function Dashboard({ token, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // My Tasks scrolling reference
  const tasksSectionRef = useRef(null);

  // Authenticated API instance using Render backend
  const taskApi = axios.create({
    baseURL: api.defaults.baseURL,
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  // Scroll to My Tasks
  const goToTasks = () => {
    tasksSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  };

  // Fetch all tasks
  const fetchTasks = async () => {
    try {
      setLoading(true);

      const response = await taskApi.get("/todos");

      setTasks(response.data.todos || response.data);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Tasks load nahi hue."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Add new task
  const addTask = async (e) => {
    e.preventDefault();

    if (!title.trim()) return;

    try {
      await taskApi.post("/todos", {
        title: title.trim(),
        description: description.trim()
      });

      setTitle("");
      setDescription("");
      await fetchTasks();
    } catch (err) {
      setError(
        err.response?.data?.message || "Task add nahi hua."
      );
    }
  };

  // Complete / Undo task
  const toggleTask = async (task) => {
    try {
      await taskApi.put(`/todos/${task._id}`, {
        completed: !task.completed
      });

      await fetchTasks();
    } catch (err) {
      setError(
        err.response?.data?.message || "Task update nahi hua."
      );
    }
  };

  // Delete task
  const deleteTask = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    try {
      await taskApi.delete(`/todos/${id}`);
      await fetchTasks();
    } catch (err) {
      setError(
        err.response?.data?.message || "Task delete nahi hua."
      );
    }
  };

  // Task statistics
  const completedTasks = tasks.filter(
    task => task.completed
  ).length;

  const pendingTasks = tasks.length - completedTasks;

  const progress = tasks.length
    ? Math.round((completedTasks / tasks.length) * 100)
    : 0;

  // Task filters
  const filteredTasks = tasks.filter(task => {
    if (filter === "completed") return task.completed;
    if (filter === "pending") return !task.completed;
    return true;
  });

  return (
    <div className="dashboard-layout">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="dashboard-brand">
          <span className="brand-icon">✓</span>
          <span>Task Manager</span>
        </div>

        <p className="sidebar-label">MENU</p>

        <div className="sidebar-link active">
          <span>▦</span> Dashboard
        </div>

        {/* MY TASKS BUTTON */}
        <button
          type="button"
          className="sidebar-link"
          onClick={goToTasks}
        >
          <span>✓</span> My Tasks
        </button>

        <div className="sidebar-bottom">

          <div className="sidebar-profile">
            <div className="profile-avatar">U</div>

            <div>
              <strong>My Account</strong>
              <small>Personal Workspace</small>
            </div>
          </div>

          <button
            className="sidebar-logout"
            onClick={onLogout}
          >
            ↪ Logout
          </button>

        </div>
      </aside>

      {/* MAIN DASHBOARD */}
      <main className="dashboard-main">

        {/* HEADER */}
        <header className="dashboard-header">

          <div>
            <p className="dashboard-eyebrow">
              WORKSPACE / OVERVIEW
            </p>

            <h1>My Dashboard</h1>

            <p className="dashboard-welcome">
              Welcome back! Here's your productivity overview.
            </p>
          </div>

          <div className="today-badge">
            <span>◉</span> Your Workspace
          </div>

        </header>

        {/* STATISTICS */}
        <section className="stats-grid">

          <div className="stat-card">
            <div className="stat-icon purple">▦</div>
            <p>Total Tasks</p>
            <h2>{tasks.length}</h2>
            <small>All your tasks</small>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">✓</div>
            <p>Completed</p>
            <h2>{completedTasks}</h2>
            <small>Tasks finished</small>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">◷</div>
            <p>Pending</p>
            <h2>{pendingTasks}</h2>
            <small>Tasks remaining</small>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue">↗</div>
            <p>Progress</p>
            <h2>{progress}%</h2>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

        </section>

        {/* DASHBOARD CONTENT */}
        <section className="dashboard-content">

          <div className="content-left">

            {/* CREATE TASK */}
            <div className="dashboard-panel">

              <div className="panel-heading">
                <div>
                  <h2>Create New Task</h2>
                  <p>Add a new task to your workspace.</p>
                </div>

                <span className="panel-icon">＋</span>
              </div>

              <form
                onSubmit={addTask}
                className="task-form"
              >

                <label>Task Title</label>

                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="What do you need to do?"
                  required
                />

                <label>Description</label>

                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Add some details about your task..."
                  rows="4"
                />

                <button
                  type="submit"
                  className="primary-button"
                >
                  ＋ Add New Task
                </button>

              </form>
            </div>

            {/* IMAGE UPLOAD */}
            <div className="dashboard-panel image-panel">
              <ImageUpload token={token} />
            </div>

          </div>

          {/* TASKS SECTION */}
          <div className="content-right">

            <div
              className="dashboard-panel tasks-panel"
              ref={tasksSectionRef}
              id="my-tasks"
            >

              <div className="panel-heading">

                <div>
                  <h2>Your Tasks</h2>
                  <p>Manage your daily activities.</p>
                </div>

                <span className="task-count">
                  {tasks.length} Total
                </span>

              </div>

              {/* FILTER BUTTONS */}
              <div className="filter-tabs">

                {["all", "pending", "completed"].map(item => (
                  <button
                    key={item}
                    type="button"
                    className={
                      filter === item ? "filter-active" : ""
                    }
                    onClick={() => setFilter(item)}
                  >
                    {item.charAt(0).toUpperCase() + item.slice(1)}
                  </button>
                ))}

              </div>

              {/* ERROR MESSAGE */}
              {error && (
                <div className="dashboard-error">
                  {error}
                </div>
              )}

              {/* LOADING */}
              {loading && (
                <p className="empty-state">
                  Loading tasks...
                </p>
              )}

              {/* EMPTY STATE */}
              {!loading && filteredTasks.length === 0 && (
                <div className="empty-state">
                  <div className="empty-icon">✓</div>
                  <h3>No tasks found</h3>
                  <p>Add a task to get started!</p>
                </div>
              )}

              {/* TASK LIST */}
              <div className="task-list">

                {!loading && filteredTasks.map(task => (

                  <div
                    className="task-item"
                    key={task._id}
                  >

                    <div className="task-details">

                      <div
                        className={
                          task.completed
                            ? "task-check checked"
                            : "task-check"
                        }
                      >
                        {task.completed ? "✓" : "○"}
                      </div>

                      <div className="task-text">

                        <h3
                          className={
                            task.completed ? "task-done" : ""
                          }
                        >
                          {task.title}
                        </h3>

                        <p>
                          {task.description || "No description"}
                        </p>

                        <span
                          className={
                            task.completed
                              ? "status completed-status"
                              : "status pending-status"
                          }
                        >
                          {task.completed ? "Completed" : "Pending"}
                        </span>

                      </div>

                    </div>

                    {/* TASK ACTIONS */}
                    <div className="task-actions">

                      <button
                        type="button"
                        className="complete-action"
                        onClick={() => toggleTask(task)}
                        title="Change status"
                      >
                        {task.completed ? "Undo" : "✓"}
                      </button>

                      <button
                        type="button"
                        className="delete-action"
                        onClick={() => deleteTask(task._id)}
                        title="Delete task"
                      >
                        ×
                      </button>

                    </div>

                  </div>

                ))}

              </div>

            </div>

          </div>

        </section>

        {/* FOOTER */}
        <footer className="dashboard-footer">
          © 2026 Task Manager. Stay focused and productive.
        </footer>

      </main>
    </div>
  );
}

export default Dashboard;
