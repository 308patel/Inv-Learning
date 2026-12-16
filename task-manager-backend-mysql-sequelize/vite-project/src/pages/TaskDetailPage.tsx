import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  ArrowLeftIcon,
  CalendarIcon,
  CheckIcon,
  EditIcon,
  FlagIcon,
  TrashIcon,
} from '../components/Icons';
import { AuthContext } from '../context/authContext';
import { TaskSummaryContext } from '../context/taskSummaryContext';
import type { Task } from '../types/task';

export function TaskDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const authContext = useContext(AuthContext);
  const summaryContext = useContext(TaskSummaryContext);
  const token = authContext?.token ?? localStorage.getItem('token');

  const [task, setTask] = useState<Task | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium' as Task['priority'],
    status: 'pending' as Task['status'],
    dueDate: '',
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTask = async () => {
      if (!id) return;
      setLoading(true);
      setError('');

      try {
        const response = await axios.get(
          `http://localhost:5000/api/tasks/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const fetchedTask = response.data?.data?.task as Task | undefined;
        if (fetchedTask) {
          setTask(fetchedTask);
          setFormData({
            title: fetchedTask.title ?? '',
            description: fetchedTask.description ?? '',
            priority: fetchedTask.priority ?? 'medium',
            status: fetchedTask.status ?? 'pending',
            dueDate: fetchedTask.dueDate ? fetchedTask.dueDate.slice(0, 10) : '',
          });
        }
      } catch (err) {
        if (axios.isAxiosError(err)) {
          setError(err.response?.data?.message || 'Failed to load task.');
        } else {
          setError('Failed to load task.');
        }
      } finally {
        setLoading(false);
      }
    };

    void fetchTask();
  }, [id, token]);

  const handleInputChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!id) return;

    setSubmitting(true);

    try {
      const response = await axios.put(
        `http://localhost:5000/api/tasks/${id}`,
        {
          title: formData.title,
          description: formData.description,
          priority: formData.priority,
          status: formData.status,
          dueDate: formData.dueDate || null,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const updatedTask = response.data?.data?.task as Task | undefined;
      if (updatedTask) {
        setTask(updatedTask);
        toast.success('Task updated successfully.');
        void summaryContext?.refreshSummary();
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message || 'Failed to update task.');
      } else {
        toast.error('Failed to update task.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleComplete = async () => {
    if (!id) return;

    try {
      const response = await axios.patch(
        `http://localhost:5000/api/tasks/${id}/complete`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const updatedTask = response.data?.data?.task as Task | undefined;
      if (updatedTask) {
        setTask(updatedTask);
        setFormData((prev) => ({
          ...prev,
          status: updatedTask.status,
        }));
        toast.success(`Task marked as ${updatedTask.status}.`);
        void summaryContext?.refreshSummary();
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message || 'Failed to toggle task status.');
      } else {
        toast.error('Failed to toggle task status.');
      }
    }
  };

  const handleDelete = async () => {
    if (!id) return;

    try {
      await axios.delete(`http://localhost:5000/api/tasks/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      toast.success('Task deleted successfully.');
      void summaryContext?.refreshSummary();
      navigate('/tasks');
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message || 'Failed to delete task.');
      } else {
        toast.error('Failed to delete task.');
      }
    }
  };

  return (
    <main className="main-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Task Details</h1>
          <p className="page-subtitle">View or update task information.</p>
        </div>

        <Link to="/tasks" className="btn btn-secondary">
          <ArrowLeftIcon />
          <span>Back to Tasks</span>
        </Link>
      </div>

      {loading ? (
        <section className="panel-card" aria-label="Task details">
          <p>Loading task...</p>
        </section>
      ) : !task ? (
        <section className="panel-card" aria-label="Task details">
          <p className="auth-error">{error || 'Task not found.'}</p>
        </section>
      ) : (
        <section className="panel-card" aria-label="Task details">
          <div className="task-title-row" style={{ marginBottom: '12px' }}>
            <h2 style={{ margin: 0, fontSize: '20px' }}>{task.title}</h2>
            <span className={`badge badge-${task.priority}`}>
              <FlagIcon />
              {task.priority}
            </span>
            <span className={`badge badge-${task.status}`}>{task.status}</span>
          </div>

          {task.dueDate && (
            <div className="task-meta" style={{ marginBottom: '20px' }}>
              <span className="meta-item">
                <CalendarIcon />
                Due: {task.dueDate.slice(0, 10)}
              </span>
            </div>
          )}

          <form className="form-grid" onSubmit={handleSubmit}>
            <div className="form-group full">
              <label className="form-label" htmlFor="edit-title">
                Title
              </label>
              <input
                id="edit-title"
                name="title"
                type="text"
                className="form-input"
                maxLength={200}
                required
                value={formData.title}
                onChange={handleInputChange}
              />
            </div>

            <div className="form-group full">
              <label className="form-label" htmlFor="edit-description">
                Description
              </label>
              <textarea
                id="edit-description"
                name="description"
                className="form-textarea"
                value={formData.description}
                onChange={handleInputChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="edit-priority">
                Priority
              </label>
              <select
                id="edit-priority"
                name="priority"
                className="form-select"
                value={formData.priority}
                onChange={handleInputChange}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="edit-status">
                Status
              </label>
              <select
                id="edit-status"
                name="status"
                className="form-select"
                value={formData.status}
                onChange={handleInputChange}
              >
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="edit-due-date">
                Due Date
              </label>
              <input
                id="edit-due-date"
                name="dueDate"
                type="date"
                className="form-input"
                value={formData.dueDate}
                onChange={handleInputChange}
              />
            </div>

            <div className="form-group full">
              <div className="form-actions" style={{ justifyContent: 'space-between' }}>
                <button
                  type="button"
                  className="btn btn-danger-outline"
                  onClick={handleDelete}
                >
                  <TrashIcon />
                  <span>Delete Task</span>
                </button>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleToggleComplete}
                  >
                    <CheckIcon />
                    <span>Toggle Complete</span>
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={submitting}
                  >
                    <EditIcon />
                    <span>{submitting ? 'Saving...' : 'Save Changes'}</span>
                  </button>
                </div>
              </div>
            </div>
          </form>
        </section>
      )}
    </main>
  );
}
