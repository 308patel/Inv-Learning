import { useContext, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { CloseIcon, EditIcon } from './Icons';
import { AuthContext } from '../context/authContext';
import type { Task } from '../types/task';

interface EditTaskModalProps {
  task: Task | null;
  onClose: () => void;
  onUpdated: (updatedTask: Task) => void;
}

export function EditTaskModal({ task, onClose, onUpdated }: EditTaskModalProps) {
  const authContext = useContext(AuthContext);
  const token = authContext?.token ?? localStorage.getItem('token');

  const [formData, setFormData] = useState(() => ({
    title: task?.title ?? '',
    description: task?.description ?? '',
    priority: task?.priority ?? ('medium' as Task['priority']),
    status: task?.status ?? ('pending' as Task['status']),
    dueDate: task?.dueDate ? task.dueDate.slice(0, 10) : '',
  }));
  const [submitting, setSubmitting] = useState(false);

  if (!task) {
    return null;
  }

  function handleInputChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    const { name, value } = event.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!task) return;

    setSubmitting(true);

    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        priority: formData.priority,
        status: formData.status,
        dueDate: formData.dueDate || null,
      };

      const response = await axios.put(
        `http://localhost:5000/api/tasks/${task.id}`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const updatedTask = response.data?.data?.task as Task | undefined;
      if (updatedTask) {
        onUpdated(updatedTask);
        toast.success('Task updated successfully.');
      }
      onClose();
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message || 'Failed to update task.');
      } else {
        toast.error('Failed to update task.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      id="edit-task-modal"
      className="modal-overlay"
      style={{ display: 'flex' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-modal-title"
    >
      <div className="modal-backdrop-link" onClick={onClose} aria-hidden="true" />

      <div className="modal-dialog">
        <div className="modal-header">
          <div className="modal-title-group">
            <span className="modal-icon-badge edit">
              <EditIcon />
            </span>
            <h2 id="edit-modal-title" className="modal-title">
              Edit Task
            </h2>
          </div>

          <button
            type="button"
            className="modal-close-btn"
            title="Close"
            aria-label="Close"
            onClick={onClose}
          >
            <CloseIcon />
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-grid">
              <div className="form-group full">
                <label className="form-label" htmlFor="modal-edit-title">
                  Title
                </label>
                <input
                  id="modal-edit-title"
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
                <label className="form-label" htmlFor="modal-edit-description">
                  Description
                </label>
                <textarea
                  id="modal-edit-description"
                  name="description"
                  className="form-textarea"
                  value={formData.description}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="modal-edit-priority">
                  Priority
                </label>
                <select
                  id="modal-edit-priority"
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
                <label className="form-label" htmlFor="modal-edit-status">
                  Status
                </label>
                <select
                  id="modal-edit-status"
                  name="status"
                  className="form-select"
                  value={formData.status}
                  onChange={handleInputChange}
                >
                  <option value="pending">Pending</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div className="form-group full">
                <label className="form-label" htmlFor="modal-edit-due-date">
                  Due Date
                </label>
                <input
                  id="modal-edit-due-date"
                  name="dueDate"
                  type="date"
                  className="form-input"
                  value={formData.dueDate}
                  onChange={handleInputChange}
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <EditIcon />
              <span>{submitting ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
