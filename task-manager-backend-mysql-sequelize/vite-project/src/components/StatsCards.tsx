import { useContext } from 'react';
import {
  AlertCircleIcon,
  CheckCircleIcon,
  ClockIcon,
  ListTodoIcon,
} from './Icons';
import { TaskSummaryContext } from '../context/taskSummaryContext';
import { EMPTY_TASK_SUMMARY, type TaskSummary } from '../types/task';

interface StatsCardsProps {
  summary?: TaskSummary;
}

export function StatsCards({ summary: propSummary }: StatsCardsProps) {
  const summaryContext = useContext(TaskSummaryContext);
  const summary = propSummary ?? summaryContext?.summary ?? EMPTY_TASK_SUMMARY;

  return (
    <section className="stats-grid" aria-label="Task summary">
      <div className="stat-card">
        <div>
          <div className="stat-label">Total Tasks</div>
          <div className="stat-value">{summary.views.all}</div>
        </div>
        <div className="stat-icon blue">
          <ListTodoIcon />
        </div>
      </div>

      <div className="stat-card">
        <div>
          <div className="stat-label">Pending</div>
          <div className="stat-value">{summary.views.pending}</div>
        </div>
        <div className="stat-icon amber">
          <ClockIcon />
        </div>
      </div>

      <div className="stat-card">
        <div>
          <div className="stat-label">Completed</div>
          <div className="stat-value">{summary.views.completed}</div>
        </div>
        <div className="stat-icon green">
          <CheckCircleIcon />
        </div>
      </div>

      <div className="stat-card">
        <div>
          <div className="stat-label">High Priority</div>
          <div className="stat-value">{summary.priority.high}</div>
        </div>
        <div className="stat-icon red">
          <AlertCircleIcon />
        </div>
      </div>
    </section>
  );
}
