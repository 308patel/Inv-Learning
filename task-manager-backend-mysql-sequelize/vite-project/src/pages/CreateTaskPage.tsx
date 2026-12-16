import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeftIcon, PlusIcon } from '../components/Icons';
import React, { useContext, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { AuthContext } from '../context/authContext';
import { TaskSummaryContext } from '../context/taskSummaryContext';

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function CreateTaskPage() {
  const navigate = useNavigate();
  const authContext = useContext(AuthContext);
  const summaryContext = useContext(TaskSummaryContext);
  const token = authContext?.token ?? localStorage.getItem('token');

  const todayStr = getTodayDateString();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    status: 'pending',
    dueDate: '',
  });
  const [submitting, setSubmitting] = useState(false);

  function handleInputChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = event.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!formData.title.trim()) {
      toast.error('Task title is required.');
      return;
    }

    if (formData.dueDate && formData.dueDate < todayStr) {
      toast.error('Due date cannot be in the past.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await axios.post(
        'http://localhost:5000/api/tasks',
        {
          ...formData,
          dueDate: formData.dueDate || null,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response?.status === 201) {
        setFormData({
          title: '',
          description: '',
          priority: 'medium',
          status: 'pending',
          dueDate: '',
        });
        toast.success('Task created successfully.');
        void summaryContext?.refreshSummary();
      } else {
        toast.error('Failed to create task.');
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message || 'Failed to create task.');
      } else {
        toast.error('Error creating task.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="main-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Create New Task</h1>
          <p className="page-subtitle">Add a task with priority, status, and due date.</p>
        </div>

        <Link to="/tasks" className="btn btn-secondary">
          <ArrowLeftIcon />
          <span>Back to Tasks</span>
        </Link>
      </div>

      <section className="panel-card" aria-label="Create task form">
        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="form-group full">
            <label className="form-label" htmlFor="task-title">
              Title
            </label>
            <input
              id="task-title"
              type="text"
              className="form-input"
              placeholder="e.g. Finalize Q4 API documentation"
              maxLength={200}
              required
              name="title"
              onChange={handleInputChange}
              value={formData.title}
            />
          </div>

          <div className="form-group full">
            <label className="form-label" htmlFor="task-description">
              Description
            </label>
            <textarea
              id="task-description"
              className="form-textarea"
              placeholder="Add details, acceptance criteria, or notes..."
              name="description"
              onChange={handleInputChange}
              value={formData.description}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="task-priority">
              Priority
            </label>
            <select
              id="task-priority"
              className="form-select"
              value={formData.priority}
              name="priority"
              onChange={handleInputChange}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="task-status">
              Status
            </label>
            <select
              id="task-status"
              className="form-select"
              value={formData.status}
              name="status"
              onChange={handleInputChange}
            >
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="task-due-date">
              Due Date
            </label>
            <input
              id="task-due-date"
              type="date"
              className="form-input"
              name="dueDate"
              min={todayStr}
              value={formData.dueDate}
              onChange={handleInputChange}
            />
          </div>

          <div className="form-group full">
            <div className="form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate('/tasks')}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                <PlusIcon />
                <span>{submitting ? 'Creating...' : 'Create Task'}</span>
              </button>
            </div>
          </div>
        </form>
      </section>
    </main>
  );
}
