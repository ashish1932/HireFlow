import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Lightbulb, X } from 'lucide-react';
import { api } from '../services/api';

const ProjectsView = ({ user, tasks, setTasks, employees }) => {
  const isAdmin = user?.role === 'admin' || user?.role === 'manager';
  const COLS = ['Todo', 'In Progress', 'Review', 'Done'];
  const PRIORITY_COLOR = { Low: '#64748b', Medium: '#f59e0b', High: '#ef4444', Critical: '#7c3aed' };
  const [showForm, setShowForm] = useState(false);
  const [dragId, setDragId] = useState(null);
  const [recommendations, setRecommendations] = useState([]);

  useEffect(() => {
    if (!tasks || tasks.length === 0) {
      api.get('/tasks').then(setTasks).catch(console.error);
    }
  }, [setTasks, tasks]);

  useEffect(() => {
    if (user?.employeeId && tasks.length) {
      api.post(`/analytics/task-recommendations/${user.employeeId}`, { availableTasks: tasks })
        .then(setRecommendations)
        .catch(console.error);
    }
  }, [user, tasks]);

  const displayTasks = useMemo(() => {
    if (!isAdmin && user) {
      return tasks.filter(t => t.assignedTo?._id === user.employeeId || t.assignedTo?.email === user.email || t.assignedTo?.name === user.email?.split('@')[0]);
    }
    return tasks;
  }, [tasks, isAdmin, user]);

  const addTask = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const body = { 
      title: fd.get('title'), 
      description: fd.get('description'), 
      priority: fd.get('priority'), 
      projectName: fd.get('projectName'),
      assignedTo: fd.get('assignedTo') || (!isAdmin ? user?.employeeId : undefined)
    };
    try {
      const newTask = await api.post('/tasks', body);
      setTasks(prev => [...prev, newTask]);
      setShowForm(false);
      e.target.reset();
    } catch (err) { console.error(err); }
  };

  const moveTask = async (taskId, newStatus) => {
    try {
      const updated = await api.put(`/tasks/${taskId}`, { status: newStatus });
      setTasks(prev => prev.map(t => t._id === taskId ? updated : t));
    } catch (err) { console.error(err); }
  };

  const deleteTask = async (taskId) => {
    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks(prev => prev.filter(t => t._id !== taskId));
    } catch (err) { console.error(err); }
  };

  const handleDrop = (e, col) => {
    e.preventDefault();
    if (dragId) { moveTask(dragId, col); setDragId(null); }
  };

  const assignTask = async (taskId) => {
    try {
      const updated = await api.put(`/tasks/${taskId}`, { assignedTo: user.employeeId });
      setTasks(prev => prev.map(t => t._id === taskId ? updated : t));
      setRecommendations(prev => prev.filter(r => r.taskId !== taskId));
    } catch (err) { console.error(err); }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '1.5rem', marginBottom: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Task Board</h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{tasks.length} total tasks across {COLS.length} stages</p>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
          <button className="btn-senior btn-primary" onClick={() => setShowForm(v => !v)}>
            <Plus size={16} /> Add Task
          </button>
        </div>
      </div>

      {!isAdmin && recommendations.length > 0 && (
        <div className="card-senior" style={{ borderLeft: '4px solid var(--secondary)', background: 'rgba(124, 58, 237, 0.03)' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Lightbulb size={18} color="var(--secondary)" /> AI Recommended for You
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
            {recommendations.map(rec => (
              <div key={rec.taskId} className="card-senior" style={{ background: 'white', padding: '1rem', border: '1px solid var(--secondary-light)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{rec.task.title}</div>
                  <span style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--secondary)' }}>{rec.score}% Match</span>
                </div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>{rec.reason}</p>
                <button 
                  className="btn-senior" 
                  style={{ width: '100%', marginTop: '0.75rem', fontSize: '0.75rem', background: 'var(--secondary-light)', color: 'var(--secondary)', border: 'none' }}
                  onClick={() => assignTask(rec.taskId)}
                >
                  Assign to Me
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {showForm && (
        <div className="card-senior">
          <form onSubmit={addTask} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', alignItems: 'end' }}>
            <div className="form-group">
              <label className="form-label">Task Title</label>
              <input name="title" className="form-input" required placeholder="e.g. Fix login bug" />
            </div>
            <div className="form-group">
              <label className="form-label">Project Name</label>
              <input name="projectName" className="form-input" placeholder="e.g. HireFlow Mobile App" />
            </div>
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select name="priority" className="form-input">
                <option>Low</option><option>Medium</option><option>High</option><option>Critical</option>
              </select>
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Description</label>
              <input name="description" className="form-input" placeholder="Brief description..." />
            </div>
            {isAdmin && (
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Assign To</label>
                <select name="assignedTo" className="form-input">
                  <option value="">Unassigned</option>
                  {employees?.map(emp => (
                    <option key={emp._id} value={emp._id}>{emp.name} ({emp.role})</option>
                  ))}
                </select>
              </div>
            )}
            <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '0.75rem' }}>
              <button type="submit" className="btn-senior btn-primary">Create Task</button>
              <button type="button" className="btn-senior" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', alignItems: 'start' }}>
        {COLS.map(col => (
          <div
            key={col}
            onDragOver={e => e.preventDefault()}
            onDrop={e => handleDrop(e, col)}
            style={{ background: 'var(--bg-subtle)', borderRadius: 'var(--radius-lg)', padding: '1rem', minHeight: '300px' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>{col}</span>
              <span style={{ background: 'var(--primary-light)', color: 'var(--primary)', borderRadius: '999px', fontSize: '0.7rem', fontWeight: 700, padding: '0.1rem 0.5rem' }}>
                {tasks.filter(t => t.status === col).length}
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {displayTasks.filter(t => t.status === col).map(task => (
                <div
                  key={task._id}
                  draggable
                  onDragStart={() => setDragId(task._id)}
                  className="card-senior"
                  style={{ padding: '0.875rem', cursor: 'grab', userSelect: 'none' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600, flex: 1, paddingRight: '0.5rem' }}>{task.title}</div>
                    <button onClick={() => deleteTask(task._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 0, flexShrink: 0 }}>
                      <X size={14} />
                    </button>
                  </div>
                  {task.description && <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>{task.description}</p>}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', alignItems: 'center' }}>
                      {task.projectName && <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', background: 'var(--bg-main)', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>{task.projectName}</span>}
                      {task.assignedTo && (
                        <span style={{ fontSize: '0.65rem', color: 'var(--primary)', background: 'var(--primary-light)', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>
                          @{task.assignedTo.name?.split(' ')[0]}
                        </span>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginLeft: 'auto' }}>
                      <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: PRIORITY_COLOR[task.priority] || '#64748b' }} />
                      <span style={{ fontSize: '0.65rem', color: PRIORITY_COLOR[task.priority], fontWeight: 600 }}>{task.priority}</span>
                    </div>
                  </div>
                  <select
                    value={task.status}
                    onChange={e => moveTask(task._id, e.target.value)}
                    style={{ marginTop: '0.5rem', width: '100%', fontSize: '0.7rem', padding: '0.2rem', borderRadius: '4px', border: '1px solid var(--border-subtle)', background: 'var(--bg-main)', color: 'var(--text-muted)', cursor: 'pointer' }}
                  >
                    {COLS.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProjectsView;
