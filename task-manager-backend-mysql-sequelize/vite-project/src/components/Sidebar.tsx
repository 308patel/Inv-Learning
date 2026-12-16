import { useContext } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircleIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  ListTodoIcon,
} from './Icons';
import { TaskSummaryContext } from '../context/taskSummaryContext';

export function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const summaryContext = useContext(TaskSummaryContext);
  if (!summaryContext) {
    throw new Error('Sidebar must be used within TaskSummaryProvider');
  }
  const { summary } = summaryContext;

  const activeStatus = searchParams.get('status');
  const activePriority = searchParams.get('priority');
  const activeView = searchParams.get('view');
  const isTasksPage = location.pathname === '/tasks';

  const isAllActive =
    isTasksPage && !activeStatus && !activePriority && !activeView;

  return (
    <aside className="sidebar" aria-label="Task views">
      <div className="sidebar-card">
        <p className="sidebar-title">Views</p>
        <div className="sidebar-menu">
          <button
            type="button"
            className={`sidebar-item ${isAllActive ? 'active' : ''}`}
            onClick={() => navigate('/tasks')}
          >
            <span className="sidebar-item-left">
              <ListTodoIcon />
              <span>All Tasks</span>
            </span>
            <span className="count-pill">{summary.views.all}</span>
          </button>

          <button
            type="button"
            className={`sidebar-item ${isTasksPage && activeStatus === 'pending' ? 'active' : ''}`}
            onClick={() => navigate('/tasks?status=pending')}
          >
            <span className="sidebar-item-left">
              <ClockIcon />
              <span>Pending</span>
            </span>
            <span className="count-pill">{summary.views.pending}</span>
          </button>

          <button
            type="button"
            className={`sidebar-item ${isTasksPage && activeStatus === 'completed' ? 'active' : ''}`}
            onClick={() => navigate('/tasks?status=completed')}
          >
            <span className="sidebar-item-left">
              <CheckCircleIcon />
              <span>Completed</span>
            </span>
            <span className="count-pill">{summary.views.completed}</span>
          </button>

          <button
            type="button"
            className={`sidebar-item ${isTasksPage && activeView === 'dueSoon' ? 'active' : ''}`}
            onClick={() => navigate('/tasks?view=dueSoon')}
          >
            <span className="sidebar-item-left">
              <CalendarIcon />
              <span>Due Soon</span>
            </span>
            <span className="count-pill">{summary.views.dueSoon}</span>
          </button>
        </div>
      </div>

      <div className="sidebar-card">
        <p className="sidebar-title">Priority</p>
        <div className="sidebar-menu">
          <button
            type="button"
            className={`sidebar-item ${isTasksPage && activePriority === 'high' ? 'active' : ''}`}
            onClick={() => navigate('/tasks?priority=high')}
          >
            <span className="sidebar-item-left">
              <AlertCircleIcon />
              <span>High Priority</span>
            </span>
            <span className="count-pill">{summary.priority.high}</span>
          </button>

          <button
            type="button"
            className={`sidebar-item ${isTasksPage && activePriority === 'medium' ? 'active' : ''}`}
            onClick={() => navigate('/tasks?priority=medium')}
          >
            <span className="sidebar-item-left">
              <ClockIcon />
              <span>Medium Priority</span>
            </span>
            <span className="count-pill">{summary.priority.medium}</span>
          </button>

          <button
            type="button"
            className={`sidebar-item ${isTasksPage && activePriority === 'low' ? 'active' : ''}`}
            onClick={() => navigate('/tasks?priority=low')}
          >
            <span className="sidebar-item-left">
              <CheckCircleIcon />
              <span>Low Priority</span>
            </span>
            <span className="count-pill">{summary.priority.low}</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
