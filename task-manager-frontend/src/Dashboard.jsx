
import { useEffect, useState } from "react";
import axios from "axios";
import ImageUpload from "./ImageUpload";

function Dashboard({ token, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const api = axios.create({
    baseURL: "http://localhost:3000/api",
    headers: { Authorization: `Bearer ${token}` }
  });

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await api.get("/todos");
      setTasks(response.data.todos || response.data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Tasks load nahi hue.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const addTask = async (e) => {
    e.preventDefault();

    if (!title.trim()) return;

    try {
      await api.post("/todos", { title, description });
      setTitle("");
      setDescription("");
      fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Task add nahi hua.");
    }
  };

  const toggleTask = async (task) => {
    try {
      await api.put(`/todos/${task._id}`, {
        completed: !task.completed
      });
      fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Task update nahi hua.");
    }
  };

  const deleteTask = async (id) => {
    try {
      await api.delete(`/todos/${id}`);
      fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Task delete nahi hua.");
    }
  };

  const filteredTasks = tasks.filter((task) => {
    if (filter === "completed") return task.completed;
    if (filter === "pending") return !task.completed;
    return true;
  });

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1>My Task Manager</h1>
        <button onClick={onLogout} style={styles.logout}>
          Logout
        </button>
      </header>

      <form onSubmit={addTask} style={styles.form}>
        <h2>Add New Task</h2>

        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Task title"
          required
          style={styles.input}
        />

        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Task description"
          style={styles.input}
        />

        <button type="submit" style={styles.addButton}>
          Add Task
        </button>
      </form>

      <ImageUpload token={token} />

      <div style={styles.filters}>
        <button onClick={() => setFilter("all")}>All</button>
        <button onClick={() => setFilter("pending")}>Pending</button>
        <button onClick={() => setFilter("completed")}>Completed</button>
      </div>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <h2>Your Tasks</h2>

      {loading && <p>Loading tasks...</p>}

      {!loading && filteredTasks.length === 0 && (
        <p>No tasks found.</p>
      )}

      {filteredTasks.map((task) => (
        <div key={task._id} style={styles.task}>
          <div>
            <h3 style={{
              textDecoration: task.completed ? "line-through" : "none"
            }}>
              {task.title}
            </h3>

            <p>{task.description}</p>

            <small>
              {task.completed ? "Completed" : "Pending"}
            </small>
          </div>

          <div style={styles.actions}>
            <button onClick={() => toggleTask(task)}>
              {task.completed ? "Undo" : "Complete"}
            </button>

            <button onClick={() => deleteTask(task._id)}>
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "850px",
    margin: "30px auto",
    padding: "20px",
    fontFamily: "Arial, sans-serif"
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  form: {
    padding: "20px",
    background: "#f1f5f9",
    borderRadius: "10px"
  },
  input: {
    display: "block",
    width: "100%",
    boxSizing: "border-box",
    padding: "12px",
    margin: "10px 0"
  },
  addButton: {
    padding: "12px 20px",
    background: "#2563eb",
    color: "white",
    border: "none",
    cursor: "pointer"
  },
  logout: {
    padding: "10px 18px",
    background: "#dc2626",
    color: "white",
    border: "none",
    cursor: "pointer"
  },
  filters: {
    display: "flex",
    gap: "10px",
    margin: "20px 0"
  },
  task: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    padding: "15px",
    margin: "12px 0",
    border: "1px solid #ddd",
    borderRadius: "8px"
  },
  actions: {
    display: "flex",
    gap: "8px"
  }
};

export default Dashboard;
