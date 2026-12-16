import { useContext, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { CloseIcon, TrashIcon } from './Icons';
import { AuthContext } from '../context/authContext';
import type { Task } from '../types/task';

interface DeleteTaskModalProps {
  task: Task | null;
  onClose: () => void;
  onDeleted: (taskId: number) => void;
}

export function DeleteTaskModal({ task, onClose, onDeleted }: DeleteTaskModalProps) {
  const authContext = useContext(AuthContext);
  const token = authContext?.token ?? localStorage.getItem('token');

  const [deleting, setDeleting] = useState(false);

  if (!task) {
    return null;
  }

  async function handleDelete() {
    if (!task) return;

    setDeleting(true);

    try {
      await axios.delete(`http://localhost:5000/api/tasks/${task.id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      toast.success('Task deleted successfully.');
      onDeleted(task.id);
      onClose();
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message || 'Failed to delete task.');
      } else {
        toast.error('Failed to delete task.');
      }
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div
      id="delete-task-modal"
      className="modal-overlay"
      style={{ display: 'flex' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      <div className="modal-backdrop-link" onClick={onClose} aria-hidden="true" />

      <div className="modal-dialog modal-sm">
        <div className="modal-header">
          <div className="modal-title-group">
            <span className="modal-icon-badge delete">
              <TrashIcon />
            </span>
            <h2 id="delete-modal-title" className="modal-title">
              Delete Task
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

        <div className="modal-body">
          <p className="modal-text">
            Are you sure you want to delete this task? This action cannot be undone.
          </p>
          <div className="modal-highlight">{task.title}</div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={handleDelete}
            disabled={deleting}
          >
            <TrashIcon />
            <span>{deleting ? 'Deleting...' : 'Delete Task'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
