import { useNavigate } from 'react-router-dom';
import {
  CalendarIcon,
  CheckIcon,
  EditIcon,
  EyeIcon,
  FlagIcon,
  TrashIcon,
} from './Icons';
import type { Task } from '../types/task';

interface TaskListProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onToggleComplete?: (task: Task) => void;
}

export function TaskList({
  tasks,
  onEdit,
  onDelete,
  onToggleComplete,
}: TaskListProps) {
  const navigate = useNavigate();
  return (
    <section className="task-list" aria-label="Task list">
      {tasks.length > 0 ? (
        tasks.map((taskItem) => (
          <article key={taskItem.id} className="task-card">
            <div className="task-card-left">
              <button
                type="button"
                className={`check-btn ${taskItem.status === 'completed' ? 'completed' : ''}`}
                title={
                  taskItem.status === 'completed'
                    ? 'Mark as pending'
                    : 'Mark as completed'
                }
                aria-label={
                  taskItem.status === 'completed'
                    ? 'Mark as pending'
                    : 'Mark as completed'
                }
                onClick={() => onToggleComplete?.(taskItem)}
              >
                <CheckIcon />
              </button>

              <div className="task-body">
                <div className="task-title-row">
                  <h3 className="task-title">{taskItem.title}</h3>
                  <span className={`badge badge-${taskItem.priority}`}>
                    <FlagIcon />
                    {taskItem.priority}
                  </span>
                  <span className={`badge badge-${taskItem.status}`}>
                    {taskItem.status}
                  </span>
                </div>
                {taskItem.description && (
                  <p className="task-desc">{taskItem.description}</p>
                )}
                {taskItem.dueDate && (
                  <div className="task-meta">
                    <span className="meta-item">
                      <CalendarIcon />
                      {taskItem.dueDate.slice(0, 10)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="task-actions">
              <button
                type="button"
                className="action-icon-btn"
                title="View task"
                aria-label="View task"
                onClick={() => navigate(`/tasks/${taskItem.id}`)}
              >
                <EyeIcon />
              </button>
              <button
                type="button"
                className="action-icon-btn"
                title="Edit task"
                aria-label="Edit task"
                onClick={() => onEdit(taskItem)}
              >
                <EditIcon />
              </button>
              <button
                type="button"
                className="action-icon-btn delete"
                title="Delete task"
                aria-label="Delete task"
                onClick={() => onDelete(taskItem)}
              >
                <TrashIcon />
              </button>
            </div>
          </article>
        ))
      ) : (
        <p>No tasks available.</p>
      )}
    </section>
  );
}
