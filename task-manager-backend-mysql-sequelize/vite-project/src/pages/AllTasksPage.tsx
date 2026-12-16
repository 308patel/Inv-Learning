import { useContext, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { PlusIcon } from '../components/Icons';
import { TaskFilters } from '../components/TaskFilters';
import { TaskList } from '../components/TaskList';
import { EditTaskModal } from '../components/EditTaskModal';
import { DeleteTaskModal } from '../components/DeleteTaskModal';
import { AuthContext } from '../context/authContext';
import { TaskSummaryContext } from '../context/taskSummaryContext';
import type { Task, TaskSummary } from '../types/task';

export function AllTasksPage() {
  const authContext = useContext(AuthContext);
  const summaryContext = useContext(TaskSummaryContext);
  const token = authContext?.token ?? localStorage.getItem('token');

  const [searchParams, setSearchParams] = useSearchParams();
  const statusFilter = searchParams.get('status') ?? '';
  const priorityFilter = searchParams.get('priority') ?? '';
  const searchFilter = searchParams.get('search') ?? '';
  const sortByFilter = searchParams.get('sortBy') ?? 'createdAt';
  const orderFilter = searchParams.get('order') ?? 'DESC';
  const viewFilter = searchParams.get('view');

  const [tasks, setTasks] = useState<Task[]>([]);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const params: Record<string, string> = {
          sortBy: sortByFilter,
          order: orderFilter,
        };
        if (statusFilter) params.status = statusFilter;
        if (priorityFilter) params.priority = priorityFilter;
        if (searchFilter.trim()) params.search = searchFilter.trim();
        if (viewFilter === 'dueSoon') params.status = 'pending';

        const response = await axios.get('http://localhost:5000/api/tasks', {
          params,
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        let fetchedTasks = (response.data?.data?.tasks ?? []) as Task[];
        if (viewFilter === 'dueSoon') {
          const today = new Date();
          const nextWeek = new Date(today);
          nextWeek.setDate(today.getDate() + 7);
          const todayStr = today.toISOString().slice(0, 10);
          const nextWeekStr = nextWeek.toISOString().slice(0, 10);

          fetchedTasks = fetchedTasks.filter(
            (item) =>
              item.dueDate &&
              item.dueDate >= todayStr &&
              item.dueDate <= nextWeekStr
          );
        }

        setTasks(fetchedTasks);

        const fetchedSummary = response.data?.data?.summary as
          | TaskSummary
          | undefined;
        if (fetchedSummary && summaryContext) {
          summaryContext.setSummary(fetchedSummary);
        }
      } catch (error) {
        console.error('Error fetching tasks:', error);
      }
    };

    fetchTasks();
  }, [
    token,
    statusFilter,
    priorityFilter,
    searchFilter,
    sortByFilter,
    orderFilter,
    viewFilter,
    summaryContext,
  ]);

  const handleFilterChange = (
    key: 'status' | 'priority' | 'sortBy' | 'order',
    value: string
  ) => {
    const nextParams = new URLSearchParams(searchParams);
    if (key === 'status' || key === 'priority') {
      nextParams.delete('view');
    }
    if (value) {
      nextParams.set(key, value);
    } else {
      nextParams.delete(key);
    }
    setSearchParams(nextParams);
  };

  const handleTaskUpdated = (updatedTask: Task) => {
    setTasks((prevTasks) =>
      prevTasks.map((t) => (t.id === updatedTask.id ? updatedTask : t))
    );
    void summaryContext?.refreshSummary();
  };

  const handleTaskDeleted = (taskId: number) => {
    setTasks((prevTasks) => prevTasks.filter((t) => t.id !== taskId));
    void summaryContext?.refreshSummary();
  };

  const handleToggleComplete = async (taskItem: Task) => {
    try {
      const response = await axios.patch(
        `http://localhost:5000/api/tasks/${taskItem.id}/complete`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const updatedTask = response.data?.data?.task as Task | undefined;
      if (updatedTask) {
        handleTaskUpdated(updatedTask);
      }
    } catch (error) {
      console.error('Error toggling task status:', error);
    }
  };

  return (
    <main className="main-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">All Tasks</h1>
          <p className="page-subtitle">Filter, sort, edit, or manage all your tasks in one place.</p>
        </div>

        <Link to="/create-task" className="btn btn-primary">
          <PlusIcon />
          <span>New Task</span>
        </Link>
      </div>

      <TaskFilters
        status={viewFilter === 'dueSoon' ? 'pending' : statusFilter}
        priority={priorityFilter}
        sortBy={sortByFilter}
        order={orderFilter}
        onFilterChange={handleFilterChange}
      />
      <TaskList
        tasks={tasks}
        onEdit={(taskItem) => setEditingTask(taskItem)}
        onDelete={(taskItem) => setDeletingTask(taskItem)}
        onToggleComplete={handleToggleComplete}
      />

      <EditTaskModal
        key={editingTask?.id ?? 'edit-modal'}
        task={editingTask}
        onClose={() => setEditingTask(null)}
        onUpdated={handleTaskUpdated}
      />
      <DeleteTaskModal
        task={deletingTask}
        onClose={() => setDeletingTask(null)}
        onDeleted={handleTaskDeleted}
      />
    </main>
  );
}
