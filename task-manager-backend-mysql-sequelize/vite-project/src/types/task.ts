export interface Task {
  id: number;
  title: string;
  description: string | null;
  priority: "low" | "medium" | "high";
  status: "pending" | "completed";
  dueDate: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface TaskSummary {
  views: {
    all: number;
    pending: number;
    completed: number;
    dueSoon: number;
  };
  priority: {
    high: number;
    medium: number;
    low: number;
  };
}

export const EMPTY_TASK_SUMMARY: TaskSummary = {
  views: {
    all: 0,
    pending: 0,
    completed: 0,
    dueSoon: 0,
  },
  priority: {
    high: 0,
    medium: 0,
    low: 0,
  },
};
