import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { CalendarIcon, FlagIcon, PlusIcon } from '../components/Icons';
import { StatsCards } from '../components/StatsCards';
import { AuthContext } from '../context/authContext';
import { TaskSummaryContext } from '../context/taskSummaryContext';
import {
  EMPTY_TASK_SUMMARY,
  type Task,
  type TaskSummary,
} from '../types/task';

export function DashboardPage() {
  const authContext = useContext(AuthContext);
  const summaryContext = useContext(TaskSummaryContext);
  const token = authContext?.token ?? localStorage.getItem('token');

  const [upcomingTasks, setUpcomingTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get('http://localhost:5000/api/tasks', {
          params: {
            status: 'pending',
            sortBy: 'dueDate',
            order: 'ASC',
          },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const fetchedTasks = (response.data?.data?.tasks ?? []) as Task[];
        const withDueDates = fetchedTasks
          .filter((item) => Boolean(item.dueDate))
          .slice(0, 3);
        setUpcomingTasks(withDueDates);

        const fetchedSummary = response.data?.data?.summary as
          | TaskSummary
          | undefined;
        if (fetchedSummary && summaryContext) {
          summaryContext.setSummary(fetchedSummary);
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    void fetchDashboardData();
  }, [token, summaryContext]);

  const summary = summaryContext?.summary ?? EMPTY_TASK_SUMMARY;
  const total = summary.views.all;
  const completed = summary.views.completed;
  const completionPct = total > 0 ? Math.round((completed / total) * 100) : 0;

  const highCount = summary.priority.high;
  const mediumCount = summary.priority.medium;
  const lowCount = summary.priority.low;

  const highPct = total > 0 ? Math.round((highCount / total) * 100) : 0;
  const mediumPct = total > 0 ? Math.round((mediumCount / total) * 100) : 0;
  const lowPct = total > 0 ? Math.round((lowCount / total) * 100) : 0;

  const formatTaskCount = (count: number) =>
    `${count} ${count === 1 ? 'task' : 'tasks'}`;

  return (
    <main className="main-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Overview of your task progress, priorities, and upcoming deadlines.</p>
        </div>

        <Link to="/create-task" className="btn btn-primary">
          <PlusIcon />
          <span>New Task</span>
        </Link>
      </div>

      <StatsCards summary={summary} />

      <section className="dashboard-grid" aria-label="Dashboard overview">
        <div className="panel-card">
          <div className="section-header">
            <h2 className="section-title">Upcoming Deadlines</h2>
            <Link to="/tasks" className="section-link">
              View All Tasks →
            </Link>
          </div>

          <div className="overview-list">
            {loading ? (
              <p>Loading upcoming deadlines...</p>
            ) : upcomingTasks.length > 0 ? (
              upcomingTasks.map((task) => (
                <Link
                  key={task.id}
                  to={`/tasks/${task.id}`}
                  className="overview-item"
                  style={{ textDecoration: 'none', color: 'inherit' }}
                >
                  <div>
                    <p className="overview-item-title">{task.title}</p>
                    <span className="overview-item-date">
                      <CalendarIcon />
                      Due {task.dueDate?.slice(0, 10)}
                    </span>
                  </div>
                  <span className={`badge badge-${task.priority}`}>
                    <FlagIcon />
                    {task.priority}
                  </span>
                </Link>
              ))
            ) : (
              <p>No upcoming deadlines.</p>
            )}
          </div>
        </div>

        <div className="panel-card">
          <div className="section-header">
            <h2 className="section-title">Progress &amp; Priority</h2>
          </div>

          <div className="progress-block">
            <div className="progress-header">
              <span>Overall Completion</span>
              <strong>
                {completionPct}% ({completed} / {total})
              </strong>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>

          <div className="breakdown-list">
            <div>
              <div className="progress-header">
                <span>High Priority</span>
                <strong>{formatTaskCount(highCount)}</strong>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill high"
                  style={{ width: `${highPct}%` }}
                />
              </div>
            </div>

            <div>
              <div className="progress-header">
                <span>Medium Priority</span>
                <strong>{formatTaskCount(mediumCount)}</strong>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill medium"
                  style={{ width: `${mediumPct}%` }}
                />
              </div>
            </div>

            <div>
              <div className="progress-header">
                <span>Low Priority</span>
                <strong>{formatTaskCount(lowCount)}</strong>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill low"
                  style={{ width: `${lowPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
