
import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:5000/api/tasks";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [filter, setFilter] = useState("All");
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch tasks from MongoDB
  const fetchTasks = async () => {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error("Unable to load tasks");

      const data = await response.json();
      setTasks(data);
      setError("");
    } catch (err) {
      setError("Could not connect to the backend. Please check the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Add a new task
  const addTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim() }),
      });

      if (!response.ok) throw new Error("Could not add task");

      const newTask = await response.json();
      setTasks((previous) => [newTask, ...previous]);
      setTitle("");
      setError("");
    } catch {
      setError("Could not add task. Please try again.");
    }
  };

  // Mark task as completed or active
  const toggleTask = async (task) => {
    try {
      const response = await fetch(`${API_URL}/${task._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !task.completed }),
      });

      if (!response.ok) throw new Error("Update failed");

      const updatedTask = await response.json();
      setTasks((previous) =>
        previous.map((item) =>
          item._id === task._id ? updatedTask : item
        )
      );
      setError("");
    } catch {
      setError("Could not update task.");
    }
  };

  // Delete a task
  const deleteTask = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Delete failed");

      setTasks((previous) => previous.filter((task) => task._id !== id));
      setError("");
    } catch {
      setError("Could not delete task.");
    }
  };

  // Start editing a task
  const startEditing = (task) => {
    setEditingId(task._id);
    setEditTitle(task.title);
  };

  // Save edited task
  const saveEdit = async (id) => {
    if (!editTitle.trim()) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: editTitle.trim() }),
      });

      if (!response.ok) throw new Error("Edit failed");

      const updatedTask = await response.json();
      setTasks((previous) =>
        previous.map((task) => task._id === id ? updatedTask : task)
      );

      setEditingId(null);
      setEditTitle("");
      setError("");
    } catch {
      setError("Could not save changes.");
    }
  };

  // Filter tasks
  const filteredTasks = tasks.filter((task) => {
    if (filter === "Active") return !task.completed;
    if (filter === "Completed") return task.completed;
    return true;
  });

  const remainingTasks = tasks.filter((task) => !task.completed).length;

  return (
    <div className="app">
      <div className="todo-container">
        <header className="header">
          <p className="eyebrow">YOUR DAILY PRODUCTIVITY SPACE</p>
          <h1>My To-Do List <span>✦</span></h1>
          <p className="subtitle">Plan your day, one task at a time.</p>
        </header>

        <form className="task-form" onSubmit={addTask}>
          <input
            type="text"
            placeholder="What do you need to do?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={150}
          />
          <button type="submit">+ Add Task</button>
        </form>

        {error && <p className="error-message">{error}</p>}

        <div className="task-summary">
          <span>{remainingTasks} tasks remaining</span>
          <span>{tasks.length} total tasks</span>
        </div>

        <nav className="filters">
          {["All", "Active", "Completed"].map((item) => (
            <button
              key={item}
              type="button"
              className={filter === item ? "filter active-filter" : "filter"}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </nav>

        <section className="task-list">
          {loading ? (
            <p className="empty-message">Loading your tasks...</p>
          ) : filteredTasks.length === 0 ? (
            <div className="empty-message">
              <span>✧</span>
              <h3>No tasks here yet!</h3>
              <p>Add a task and make today productive.</p>
            </div>
          ) : (
            filteredTasks.map((task) => (
              <div className="task-item" key={task._id}>
                <input
                  className="task-checkbox"
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleTask(task)}
                  aria-label="Mark task as completed"
                />

                {editingId === task._id ? (
                  <input
                    className="edit-input"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") saveEdit(task._id);
                      if (e.key === "Escape") setEditingId(null);
                    }}
                    autoFocus
                  />
                ) : (
                  <span className={task.completed ? "task-title completed" : "task-title"}>
                    {task.title}
                  </span>
                )}

                <div className="task-actions">
                  {editingId === task._id ? (
                    <>
                      <button className="save-btn" onClick={() => saveEdit(task._id)}>
                        Save
                      </button>
                      <button className="cancel-btn" onClick={() => setEditingId(null)}>
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button className="edit-btn" onClick={() => startEditing(task)}>
                        Edit
                      </button>
                      <button className="delete-btn" onClick={() => deleteTask(task._id)}>
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </section>

        <footer className="footer">
          <span>Stay focused. You've got this!</span>
          <span>✦</span>
        </footer>
      </div>
    </div>
  );
}

export default App;
