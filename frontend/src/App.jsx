import { useEffect, useMemo, useState } from 'react'
import './App.css'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1'

const defaultTaskForm = {
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  dueDate: '',
}

async function requestApi(baseUrl, token, path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  })

  const payload = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(payload.message || 'Something went wrong.')
  }

  return payload
}

function App() {
  const [mode, setMode] = useState('login')
  const [authForm, setAuthForm] = useState({
    name: '',
    email: '',
    password: '',
  })
  const [taskForm, setTaskForm] = useState(defaultTaskForm)
  const [editingTaskId, setEditingTaskId] = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem('primetrade_token') || '')
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('primetrade_user')
    return savedUser ? JSON.parse(savedUser) : null
  })
  const [tasks, setTasks] = useState([])
  const [users, setUsers] = useState([])
  const [flash, setFlash] = useState(null)
  const [loading, setLoading] = useState(false)

  const isAuthenticated = Boolean(token)
  const isAdmin = user?.role === 'admin'

  const summary = useMemo(
    () => ({
      total: tasks.length,
      todo: tasks.filter((task) => task.status === 'todo').length,
      progress: tasks.filter((task) => task.status === 'in_progress').length,
      done: tasks.filter((task) => task.status === 'done').length,
    }),
    [tasks],
  )

  useEffect(() => {
    if (!token) {
      return
    }

    const loadDashboard = async () => {
      try {
        setLoading(true)

        const [profileResponse, tasksResponse] = await Promise.all([
          requestApi(API_BASE_URL, token, '/auth/me'),
          requestApi(API_BASE_URL, token, '/tasks'),
        ])

        setUser(profileResponse.data.user)
        setTasks(tasksResponse.data)

        if (profileResponse.data.user.role === 'admin') {
          const usersResponse = await requestApi(API_BASE_URL, token, '/admin/users')
          setUsers(usersResponse.data)
        } else {
          setUsers([])
        }
      } catch (error) {
        clearFlashLater(error.message || 'Something went wrong.', 'error')
        if ((error.message || '').toLowerCase().includes('token')) {
          setToken('')
          setUser(null)
          setTasks([])
          setUsers([])
          setTaskForm(defaultTaskForm)
          setEditingTaskId(null)
          localStorage.removeItem('primetrade_token')
          localStorage.removeItem('primetrade_user')
        }
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [token])

  async function hydrateDashboard() {
    try {
      setLoading(true)

      const [profileResponse, tasksResponse] = await Promise.all([
        requestApi(API_BASE_URL, token, '/auth/me'),
        requestApi(API_BASE_URL, token, '/tasks'),
      ])

      setUser(profileResponse.data.user)
      setTasks(tasksResponse.data)

      if (profileResponse.data.user.role === 'admin') {
        const usersResponse = await requestApi(API_BASE_URL, token, '/admin/users')
        setUsers(usersResponse.data)
      } else {
        setUsers([])
      }
    } catch (error) {
      handleError(error)
    } finally {
      setLoading(false)
    }
  }

  function persistAuth(nextToken, nextUser) {
    setToken(nextToken)
    setUser(nextUser)
    localStorage.setItem('primetrade_token', nextToken)
    localStorage.setItem('primetrade_user', JSON.stringify(nextUser))
  }

  function clearFlashLater(message, tone = 'success') {
    setFlash({ message, tone })

    if (window.__primetradeFlashTimeout) {
      window.clearTimeout(window.__primetradeFlashTimeout)
    }

    window.__primetradeFlashTimeout = window.setTimeout(() => {
      setFlash(null)
    }, 2500)
  }

  function handleError(error) {
    clearFlashLater(error.message || 'Something went wrong.', 'error')
    if ((error.message || '').toLowerCase().includes('token')) {
      logout()
    }
  }

  function resetTaskForm() {
    setTaskForm(defaultTaskForm)
    setEditingTaskId(null)
  }

  async function submitAuth(event) {
    event.preventDefault()

    try {
      setLoading(true)
      const path = mode === 'register' ? '/auth/register' : '/auth/login'
      const body =
        mode === 'register'
          ? authForm
          : { email: authForm.email, password: authForm.password }

      const response = await requestApi(API_BASE_URL, token, path, {
        method: 'POST',
        body: JSON.stringify(body),
      })

      persistAuth(response.data.token, response.data.user)
      clearFlashLater(response.message || 'Authenticated successfully.')
      setAuthForm({ name: '', email: '', password: '' })
    } catch (error) {
      handleError(error)
    } finally {
      setLoading(false)
    }
  }

  async function submitTask(event) {
    event.preventDefault()

    try {
      setLoading(true)
      const path = editingTaskId ? `/tasks/${editingTaskId}` : '/tasks'
      const method = editingTaskId ? 'PUT' : 'POST'

      await requestApi(API_BASE_URL, token, path, {
        method,
        body: JSON.stringify({
          ...taskForm,
          dueDate: taskForm.dueDate || undefined,
        }),
      })

      clearFlashLater(editingTaskId ? 'Task updated successfully.' : 'Task created successfully.')
      resetTaskForm()
      await hydrateDashboard()
    } catch (error) {
      handleError(error)
    } finally {
      setLoading(false)
    }
  }

  async function removeTask(taskId) {
    try {
      setLoading(true)
      await requestApi(API_BASE_URL, token, `/tasks/${taskId}`, { method: 'DELETE' })
      clearFlashLater('Task deleted successfully.')
      await hydrateDashboard()
    } catch (error) {
      handleError(error)
    } finally {
      setLoading(false)
    }
  }

  function startEditing(task) {
    setEditingTaskId(task.id)
    setTaskForm({
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
    })
  }

  function logout() {
    setToken('')
    setUser(null)
    setTasks([])
    setUsers([])
    resetTaskForm()
    localStorage.removeItem('primetrade_token')
    localStorage.removeItem('primetrade_user')
  }

  return (
    <div className="app-shell">
      <div className="ambient ambient-left"></div>
      <div className="ambient ambient-right"></div>

      <main className="layout">
        <section className="hero-panel">
          <p className="eyebrow">Backend Developer Internship Assignment</p>
          <h1>Primetrade Task Control Center</h1>
          <p className="hero-copy">
            A lightweight React dashboard that exercises versioned Node.js APIs for
            authentication, role-based access, and task management.
          </p>

          <div className="hero-links">
            <a href="http://localhost:4000/docs" target="_blank" rel="noreferrer">
              Open Swagger Docs
            </a>
            <a href="http://localhost:4000/health" target="_blank" rel="noreferrer">
              Check API Health
            </a>
          </div>

          <div className="stat-grid">
            <article>
              <span>{summary.total}</span>
              <small>Total Tasks</small>
            </article>
            <article>
              <span>{summary.todo}</span>
              <small>Queued</small>
            </article>
            <article>
              <span>{summary.progress}</span>
              <small>In Progress</small>
            </article>
            <article>
              <span>{summary.done}</span>
              <small>Completed</small>
            </article>
          </div>

          <div className="credentials">
            <h2>Demo Admin</h2>
            <p>Email: <strong>admin@primetrade.ai</strong></p>
            <p>Password: <strong>Admin@123</strong></p>
          </div>
        </section>

        <section className="workspace-panel">
          {flash ? <div className={`flash ${flash.tone}`}>{flash.message}</div> : null}

          {!isAuthenticated ? (
            <div className="auth-card">
              <div className="mode-switch">
                <button
                  type="button"
                  className={mode === 'login' ? 'active' : ''}
                  onClick={() => setMode('login')}
                >
                  Login
                </button>
                <button
                  type="button"
                  className={mode === 'register' ? 'active' : ''}
                  onClick={() => setMode('register')}
                >
                  Register
                </button>
              </div>

              <form className="stack" onSubmit={submitAuth}>
                {mode === 'register' ? (
                  <label>
                    Full Name
                    <input
                      value={authForm.name}
                      onChange={(event) => setAuthForm({ ...authForm, name: event.target.value })}
                      placeholder="Ava Singh"
                    />
                  </label>
                ) : null}

                <label>
                  Email
                  <input
                    type="email"
                    value={authForm.email}
                    onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })}
                    placeholder="ava@example.com"
                  />
                </label>

                <label>
                  Password
                  <input
                    type="password"
                    value={authForm.password}
                    onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })}
                    placeholder="StrongPass1"
                  />
                </label>

                <button type="submit" className="primary-button" disabled={loading}>
                  {loading ? 'Working...' : mode === 'register' ? 'Create account' : 'Sign in'}
                </button>
              </form>
            </div>
          ) : (
            <div className="dashboard-grid">
              <div className="panel profile-panel">
                <div>
                  <p className="panel-label">Authenticated Session</p>
                  <h2>{user?.name}</h2>
                  <p>{user?.email}</p>
                </div>
                <div className="role-pill">{user?.role}</div>
                <button type="button" className="ghost-button" onClick={logout}>
                  Logout
                </button>
              </div>

              <div className="panel">
                <div className="panel-head">
                  <div>
                    <p className="panel-label">{editingTaskId ? 'Update task' : 'Create task'}</p>
                    <h2>Task Form</h2>
                  </div>
                  {editingTaskId ? (
                    <button type="button" className="ghost-button" onClick={resetTaskForm}>
                      Cancel edit
                    </button>
                  ) : null}
                </div>

                <form className="stack" onSubmit={submitTask}>
                  <label>
                    Title
                    <input
                      value={taskForm.title}
                      onChange={(event) => setTaskForm({ ...taskForm, title: event.target.value })}
                      placeholder="Prepare release notes"
                    />
                  </label>

                  <label>
                    Description
                    <textarea
                      rows="4"
                      value={taskForm.description}
                      onChange={(event) => setTaskForm({ ...taskForm, description: event.target.value })}
                      placeholder="Summarize the latest API changes for the team."
                    />
                  </label>

                  <div className="split">
                    <label>
                      Status
                      <select
                        value={taskForm.status}
                        onChange={(event) => setTaskForm({ ...taskForm, status: event.target.value })}
                      >
                        <option value="todo">Todo</option>
                        <option value="in_progress">In Progress</option>
                        <option value="done">Done</option>
                      </select>
                    </label>

                    <label>
                      Priority
                      <select
                        value={taskForm.priority}
                        onChange={(event) => setTaskForm({ ...taskForm, priority: event.target.value })}
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                      </select>
                    </label>
                  </div>

                  <label>
                    Due Date
                    <input
                      type="date"
                      value={taskForm.dueDate}
                      onChange={(event) => setTaskForm({ ...taskForm, dueDate: event.target.value })}
                    />
                  </label>

                  <button type="submit" className="primary-button" disabled={loading}>
                    {loading ? 'Saving...' : editingTaskId ? 'Update task' : 'Create task'}
                  </button>
                </form>
              </div>

              <div className="panel full-span">
                <div className="panel-head">
                  <div>
                    <p className="panel-label">Protected Resource</p>
                    <h2>Task Inventory</h2>
                  </div>
                  <button type="button" className="ghost-button" onClick={hydrateDashboard}>
                    Refresh
                  </button>
                </div>

                <div className="task-list">
                  {tasks.length === 0 ? (
                    <div className="empty-state">No tasks yet. Create your first task to test the API.</div>
                  ) : (
                    tasks.map((task) => (
                      <article key={task.id} className="task-card">
                        <div className="task-topline">
                          <h3>{task.title}</h3>
                          <span className={`status ${task.status}`}>{task.status.replace('_', ' ')}</span>
                        </div>
                        <p>{task.description}</p>
                        <div className="task-meta">
                          <span>Priority: {task.priority}</span>
                          <span>Owner: {task.owner?.name || 'Unknown'}</span>
                          <span>
                            Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'Not set'}
                          </span>
                        </div>
                        <div className="task-actions">
                          <button type="button" onClick={() => startEditing(task)}>
                            Edit
                          </button>
                          <button type="button" onClick={() => removeTask(task.id)}>
                            Delete
                          </button>
                        </div>
                      </article>
                    ))
                  )}
                </div>
              </div>

              {isAdmin ? (
                <div className="panel full-span">
                  <div className="panel-head">
                    <div>
                      <p className="panel-label">RBAC View</p>
                      <h2>Admin User Directory</h2>
                    </div>
                  </div>

                  <div className="user-grid">
                    {users.map((entry) => (
                      <article key={entry.id} className="user-card">
                        <h3>{entry.name}</h3>
                        <p>{entry.email}</p>
                        <div className="task-meta">
                          <span>Role: {entry.role}</span>
                          <span>Tasks: {entry.tasks?.length || 0}</span>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default App
