import axios from "axios";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { AuthContext } from "./authContext";
import { EMPTY_TASK_SUMMARY, type TaskSummary } from "../types/task";

interface TaskSummaryContextType {
  summary: TaskSummary;
  setSummary: (summary: TaskSummary) => void;
  refreshSummary: () => Promise<void>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const TaskSummaryContext = createContext<
  TaskSummaryContextType | undefined
>(undefined);

interface TaskSummaryProviderProps {
  children: ReactNode;
}

export function TaskSummaryProvider({ children }: TaskSummaryProviderProps) {
  const authContext = useContext(AuthContext);
  const token = authContext?.token ?? localStorage.getItem("token");
  const isAuthenticated = authContext?.isAuthenticated ?? false;

  const [summary, setSummary] = useState<TaskSummary>(EMPTY_TASK_SUMMARY);

  const refreshSummary = useCallback(async () => {
    if (!token) {
      setSummary(EMPTY_TASK_SUMMARY);
      return;
    }

    try {
      const response = await axios.get("http://localhost:5000/api/tasks", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const fetchedSummary = response.data?.data?.summary as
        | TaskSummary
        | undefined;
      if (fetchedSummary) {
        setSummary(fetchedSummary);
      }
    } catch (error) {
      console.error("Error fetching task summary:", error);
    }
  }, [token]);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      return;
    }

    let cancelled = false;
    const loadSummary = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/tasks", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const fetchedSummary = response.data?.data?.summary as
          | TaskSummary
          | undefined;
        if (!cancelled && fetchedSummary) {
          setSummary(fetchedSummary);
        }
      } catch (error) {
        console.error("Error fetching task summary:", error);
      }
    };

    void loadSummary();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, token]);

  const activeSummary = isAuthenticated ? summary : EMPTY_TASK_SUMMARY;

  return (
    <TaskSummaryContext.Provider
      value={{ summary: activeSummary, setSummary, refreshSummary }}
    >
      {children}
    </TaskSummaryContext.Provider>
  );
}

export default TaskSummaryProvider;
