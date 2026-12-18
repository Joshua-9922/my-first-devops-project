import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import './App.css';
import './Scene.css';
import Tilt from './tilt';
import Scene3D, { Cube } from './scene3d';

const API = 'http://localhost:5000/api/tasks';
const NAV = [
  { key: 'all', label: '📋  All Tasks' },
  { key: 'pending', label: '⏳  Pending' },
  { key: 'completed', label: '✅  Completed' },
];

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await axios.get(API);
      setTasks(res.data);
      setError('');
    } catch {
      setError('Could not reach the server. Is the backend running on port 5000?');
    }
  };

  const addTask = async (e) => {
    e.preventDefault();
    const clean = title.trim();
    if (!clean) return;
    try {
      const res = await axios.post(API, { title: clean });
      setTasks((prev) => [...prev, res.data]);
      setTitle('');
      setError('');
    } catch {
      setError('Could not add the task.');
    }
  };

  const deleteTask = async (id) => {
    try {
      await axios.delete(`${API}/${id}`);
      setTasks((prev) => prev.filter((t) => t._id !== id));
    } catch {
      setError('Could not delete the task.');
    }
  };

  // Optimistic toggle; tries to persist if your backend supports PUT /:id
  const toggleTask = async (task) => {
    const completed = !task.completed;
    setTasks((prev) => prev.map((t) => (t._id === task._id ? { ...t, completed } : t)));
    try {
      await axios.put(`${API}/${task._id}`, { completed });
    } catch {
      /* backend has no update route yet – status stays local */
    }
  };

  const total = tasks.length;
  const done = tasks.filter((t) => t.completed).length;
  const pending = total - done;
  const percent = total ? Math.round((done / total) * 100) : 0;
  const counts = { all: total, pending, completed: done };

  const visible = useMemo(
    () =>
      tasks.filter((t) => {
        const matchFilter =
          filter === 'all' || (filter === 'completed' ? t.completed : !t.completed);
        return matchFilter && t.title.toLowerCase().includes(search.toLowerCase());
      }),
    [tasks, filter, search]
  );

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="App">
      <Scene3D />
      <aside className="sidebar">
        <div className="logo">
          <span className="logo-cube"><Cube size={26} /></span>
          <div>Task<span>Flow</span></div>
        </div>
        <ul>
          {NAV.map((n) => (
            <li
              key={n.key}
              className={filter === n.key ? 'active' : ''}
              onClick={() => setFilter(n.key)}
            >
              {n.label}
              <span className="count">{counts[n.key]}</span>
            </li>
          ))}
        </ul>
        <div className="sidebar-footer">
          <strong>{percent}% complete</strong>
          Keep going — {pending} task{pending === 1 ? '' : 's'} left to finish.
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>{greeting} 👋</h1>
            <p>Here's what's on your plate today.</p>
          </div>
          <input
            className="search"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </header>

        <section className="stats">
          <Tilt className="stat-card accent" max={12}>
            <p>Total Tasks</p>
            <h2>{total}</h2>
            <span>All your tasks</span>
          </Tilt>
          <Tilt className="stat-card" max={12}>
            <p>Completed</p>
            <h2>{done}</h2>
            <span>{percent}% done</span>
            <div className="progress"><div style={{ width: `${percent}%` }} /></div>
          </Tilt>
          <Tilt className="stat-card" max={12}>
            <p>Pending</p>
            <h2>{pending}</h2>
            <span style={{ color: '#ffc46b' }}>Still to do</span>
          </Tilt>
        </section>

        <section className="task-section">
          <div className="section-header">
            <h2>My Tasks</h2>
            <div className="tabs">
              {NAV.map((n) => (
                <button
                  key={n.key}
                  className={`tab ${filter === n.key ? 'active' : ''}`}
                  onClick={() => setFilter(n.key)}
                >
                  {n.key[0].toUpperCase() + n.key.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {error && <div className="error-banner">{error}</div>}

          <form className="add-form" onSubmit={addTask}>
            <input
              className="add-input"
              placeholder="What needs to be done?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <button className="add-btn" type="submit" disabled={!title.trim()}>
              + Add Task
            </button>
          </form>

          {visible.length === 0 ? (
            <div className="empty">
              {total === 0 ? '🎉 No tasks yet — add your first one above.' : 'No tasks match your filter.'}
            </div>
          ) : (
            visible.map((task) => (
              <Tilt className={`task ${task.completed ? 'done' : ''}`} key={task._id} max={3}>
                <div className="task-left">
                  <button
                    className={`check ${task.completed ? 'on' : ''}`}
                    onClick={() => toggleTask(task)}
                    aria-label="Toggle complete"
                  >
                    {task.completed ? '✓' : ''}
                  </button>
                  <div>
                    <h3>{task.title}</h3>
                    <p>
                      {task.createdAt
                        ? new Date(task.createdAt).toLocaleDateString()
                        : 'Task'}
                    </p>
                  </div>
                </div>
                <div className="task-actions">
                  <button
                    className={`badge ${task.completed ? 'completed' : 'pending'}`}
                    onClick={() => toggleTask(task)}
                  >
                    {task.completed ? 'Completed' : 'Pending'}
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => deleteTask(task._id)}
                    aria-label="Delete task"
                  >
                    🗑
                  </button>
                </div>
              </Tilt>
            ))
          )}
        </section>
      </main>
    </div>
  );
}

export default App;