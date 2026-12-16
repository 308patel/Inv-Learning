import { useContext, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import {
  BellIcon,
  LayoutDashboardIcon,
  ListTodoIcon,
  LogoCheckSquareIcon,
  PlusCircleIcon,
  SearchIcon,
  SunMoonIcon,
} from './Icons';
import { ThemeContext } from '../context/themeContext';
import { AuthContext } from '../context/authContext';
import { TaskSummaryContext } from '../context/taskSummaryContext';
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom';

interface TaskNotification {
  id: number;
  taskId: number;
  title: string;
  priority: 'low' | 'medium' | 'high';
  dueDate: string;
  type: 'overdue' | 'due_today' | 'due_soon';
  message: string;
}

function getNotificationKey(item: TaskNotification) {
  return `${item.taskId}:${item.dueDate}:${item.type}`;
}

export function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('Navbar must be used within ThemeProvider');
  }
  const authContext = useContext(AuthContext);
  if (!authContext) {
    throw new Error('Navbar must be used within AuthProvider');
  }
  const summaryContext = useContext(TaskSummaryContext);

  const { theme, toggleTheme } = context;
  const { user, token, logout } = authContext;

  const storageKey = user?.id ? `readNotifications_${user.id}` : null;

  const [notifications, setNotifications] = useState<TaskNotification[]>([]);
  const [readKeys, setReadKeys] = useState<string[]>(() => {
    if (!storageKey) return [];
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState(
    () => searchParams.get('search') ?? ''
  );
  const notificationRef = useRef<HTMLDivElement>(null);
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (searchDebounceRef.current) {
        clearTimeout(searchDebounceRef.current);
      }
    };
  }, []);

  const applySearch = (value: string) => {
    const trimmed = value.trim();
    if (location.pathname === '/tasks') {
      const nextParams = new URLSearchParams(searchParams);
      if (trimmed) {
        nextParams.set('search', trimmed);
      } else {
        nextParams.delete('search');
      }
      setSearchParams(nextParams, { replace: true });
    } else if (trimmed) {
      navigate(`/tasks?search=${encodeURIComponent(trimmed)}`);
    }
  };

  useEffect(() => {
    const authToken = token ?? localStorage.getItem('token');
    if (!authToken) {
      return;
    }

    let cancelled = false;
    const fetchNotifications = async () => {
      try {
        const response = await axios.get(
          'http://localhost:5000/api/tasks/notifications',
          {
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
          }
        );
        const list = (response.data?.data?.notifications ??
          []) as TaskNotification[];
        if (!cancelled) {
          setNotifications(list);
        }
      } catch (error) {
        console.error('Error fetching notifications:', error);
      }
    };

    void fetchNotifications();
    return () => {
      cancelled = true;
    };
  }, [token, summaryContext?.summary]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const persistReadKeys = (nextKeys: string[]) => {
    setReadKeys(nextKeys);
    if (storageKey) {
      localStorage.setItem(storageKey, JSON.stringify(nextKeys));
    }
  };

  const markAsRead = (item: TaskNotification) => {
    const key = getNotificationKey(item);
    if (!readKeys.includes(key)) {
      persistReadKeys([...readKeys, key]);
    }
  };

  const markAllAsRead = () => {
    const allKeys = notifications.map(getNotificationKey);
    const merged = Array.from(new Set([...readKeys, ...allKeys]));
    persistReadKeys(merged);
  };

  const unreadCount = notifications.filter(
    (item) => !readKeys.includes(getNotificationKey(item))
  ).length;

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'U';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        <Link to="/tasks" className="brand">
          <span className="brand-icon">
            <LogoCheckSquareIcon />
          </span>
          <span>TaskFlow</span>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `nav-link ${isActive || location.pathname === '/' ? 'active' : ''}`
            }
          >
            <LayoutDashboardIcon />
            <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/tasks"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <ListTodoIcon />
            <span>All Tasks</span>
          </NavLink>

          <NavLink
            to="/create-task"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <PlusCircleIcon />
            <span>New Task</span>
          </NavLink>
        </nav>
      </div>

      <div className="navbar-right">
        <form
          className="search-box"
          onSubmit={(e) => {
            e.preventDefault();
            if (searchDebounceRef.current) {
              clearTimeout(searchDebounceRef.current);
            }
            applySearch(searchTerm);
          }}
        >
          <SearchIcon />
          <input
            type="text"
            placeholder="Search tasks..."
            aria-label="Search tasks"
            value={searchTerm}
            onChange={(e) => {
              const value = e.target.value;
              setSearchTerm(value);
              if (searchDebounceRef.current) {
                clearTimeout(searchDebounceRef.current);
              }
              searchDebounceRef.current = setTimeout(() => {
                applySearch(value);
              }, 5);
            }}
          />
        </form>

        <button
          type="button"
          className="icon-btn"
          title="Toggle theme"
          aria-label="Toggle theme"
          onClick={toggleTheme}
          value={theme}
        >
          <SunMoonIcon />
        </button>

        <div className="notification-wrapper" ref={notificationRef}>
          <button
            type="button"
            className="icon-btn notification-btn"
            title="Notifications"
            aria-label="Notifications"
            aria-expanded={dropdownOpen}
            onClick={() => setDropdownOpen((prev) => !prev)}
          >
            <BellIcon />
            {unreadCount > 0 && (
              <span className="notification-badge">{unreadCount}</span>
            )}
          </button>

          {dropdownOpen && (
            <div className="notification-dropdown" role="menu">
              <div className="notification-header">
                <span>Notifications ({unreadCount} unread)</span>
                {unreadCount > 0 && (
                  <div className="notification-header-actions">
                    <button
                      type="button"
                      className="notification-mark-all-btn"
                      onClick={markAllAsRead}
                    >
                      Mark all as read
                    </button>
                  </div>
                )}
              </div>

              {notifications.length === 0 ? (
                <p className="notification-empty">
                  No overdue or upcoming tasks.
                </p>
              ) : (
                <div className="notification-list">
                  {notifications.map((item) => {
                    const isUnread = !readKeys.includes(
                      getNotificationKey(item)
                    );
                    return (
                      <div
                        key={item.id}
                        className={`notification-item ${isUnread ? 'unread' : ''}`}
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          markAsRead(item);
                          setDropdownOpen(false);
                          navigate(`/tasks/${item.taskId}`);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            markAsRead(item);
                            setDropdownOpen(false);
                            navigate(`/tasks/${item.taskId}`);
                          }
                        }}
                      >
                        <div className="notification-item-top">
                          <span className="notification-item-title">
                            {item.title}
                          </span>
                          <span className={`badge badge-${item.priority}`}>
                            {item.priority}
                          </span>
                        </div>
                        <div className="notification-item-footer">
                          <span className="notification-item-msg">
                            {item.message}
                          </span>
                          {isUnread && (
                            <button
                              type="button"
                              className="notification-mark-read-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                markAsRead(item);
                              }}
                            >
                              Mark as read
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="avatar-pill">
          <span className="avatar-circle">{initials}</span>
          <span>{user?.name ?? 'User'}</span>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>
    </header>
  );
}
