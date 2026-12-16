import React, { useContext, useState } from 'react';
import {
  Bell,
  LogOut,
  Menu,
  X,
  Info
} from 'lucide-react';
import './App.css';
import WalletPage from './Wallets';
import StatsPage from './Stats';
import DashboardPage from './Dashboard';
import Navbar from './Navbar';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import Login from './Login';
import Profile from './Profile';
import Registration from './Registration';
import Subscription from './Subscription';
import Groups from './Groups';
import GroupDetails from './GroupDetails';
import ForgotPassword from './ForgotPassword';
import ResetPassword from './ResetPassword';
import { Context } from './Context.jsx';
import ProtectedRoute from './ProtectedRoutes.jsx';
import { Toaster, toast } from 'react-hot-toast';
import axios from 'axios';

function App() {
  const {user, token, setUser, setToken, page} = useContext(Context);
   const [showLogout, setShowLogout] = useState(false);
   const [isSidebarOpen, setIsSidebarOpen] = useState(false);
   const [notifications, setNotifications] = useState([]);
   const [showNotifications, setShowNotifications] = useState(false);
   const [unreadCount, setUnreadCount] = useState(0);
  const toastedIds = React.useRef(new Set());
  const navigate = useNavigate()

  const fetchNotifications = async () => {
    try {
      const response = await axios.get('http://localhost:5001/api/notifications', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const newNotifications = response.data.data;
      
      // Trigger toasts for new unread notifications
      newNotifications.forEach(n => {
        if (!n.is_read && !toastedIds.current.has(n.id)) {
          toastedIds.current.add(n.id);
          showPushNotification(n.message);
        }
      });

      setNotifications(newNotifications);
      setUnreadCount(newNotifications.filter(n => !n.is_read).length);
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  };

  const showPushNotification = (message) => {
    toast.custom((t) => (
      <div
        className={`${t.visible ? 'toast-enter' : 'toast-leave'}`}
        style={{
          background: 'rgba(20, 20, 20, 0.95)',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          padding: '1rem',
          borderRadius: '1.25rem',
          color: 'white',
          boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          minWidth: '320px',
          maxWidth: '450px',
          pointerEvents: 'auto',
          marginRight: '1rem',
          marginTop: '1rem'
        }}
      >
        <div style={{ 
          background: 'linear-gradient(135deg, var(--primary) 0%, #a855f7 100%)', 
          padding: '0.6rem', 
          borderRadius: '1rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 12px var(--primary-glow)'
        }}>
          <Bell size={20} color="white" />
        </div>
        <div style={{ flex: 1 }}>
          <p style={{ fontWeight: 700, fontSize: '0.9rem', margin: 0, color: 'white' }}>New Activity</p>
          <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.7)', margin: '0.2rem 0 0 0', lineHeight: '1.4' }}>{message}</p>
        </div>
        <button 
          onClick={() => toast.dismiss(t.id)}
          style={{ background: 'rgba(255,255,255,0.05)', border: 'none', color: 'var(--text-dim)', cursor: 'pointer', padding: '0.4rem', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onMouseOver={(e) => e.currentTarget.style.color = 'white'}
          onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-dim)'}
        >
          <X size={16} />
        </button>
      </div>
    ), { duration: 5000, position: 'top-right' });
  };

  const markAsRead = async (id) => {
    try {
      await axios.put(`http://localhost:5001/api/notifications/${id}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchNotifications();
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await axios.put('http://localhost:5001/api/notifications/read-all', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchNotifications();
    } catch (error) {
      console.error("Error marking all as read:", error);
    }
  };

  React.useEffect(() => {
    if (token) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000); // Poll every 30s
      return () => clearInterval(interval);
    }
  }, [token]);
  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setShowLogout(false)
    navigate('/login')
    
    
  };

  return (
    <div className="app-container">
    <Toaster 
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: '#161b22',
          color: '#fff',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '1rem',
          padding: '1rem',
          backdropFilter: 'blur(10px)',
        },
        success: {
          iconTheme: {
            primary: '#10b981',
            secondary: '#fff',
          },
        },
        error: {
          iconTheme: {
            primary: '#f43f5e',
            secondary: '#fff',
          },
        },
      }}
    />
    <Navbar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      {/* Main Content */}
      <main className="main-content">
        {/* Universal Header */}
        {token && (
          <header className="dashboard-header fade-in" style={{ position: 'relative', zIndex: 100 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <button 
                className="mobile-menu-btn glass-card"
                style={{ padding: '0.5rem', borderRadius: '0.75rem', display: 'none', alignItems: 'center', justifyContent: 'center' }}
                onClick={() => setIsSidebarOpen(true)}
              >
                <Menu size={24} />
              </button>
              <div>
                <h1 style={{ fontSize: '1.875rem', margin: 0 }}>{page}</h1>
                <p style={{ color: 'var(--text-dim)', margin: 0 }}>Welcome back to your financial center.</p>
              </div>
            </div>
            <div className="user-profile desktop-profile">
              <div style={{ position: 'relative' }}>
                <div 
                  className="glass-card" 
                  style={{ padding: '0.5rem', borderRadius: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'center', cursor: 'pointer' }}
                  onClick={() => setShowLogout(!showLogout)}
                >
                  <div className="avatar">{user?.avatar}</div>
                  <span style={{ fontSize: '0.875rem', fontWeight: 500, marginRight: '0.5rem' }}>  {user?.name} </span>
                </div>
                
                { showLogout && (
                  <div 
                    className="glass-card fade-in" 
                    style={{ 
                      position: 'absolute', 
                      top: 'calc(100% + 10px)', 
                      right: '0', 
                      width: '100%', 
                      padding: '0.5rem', 
                      borderRadius: '0.75rem', 
                      zIndex: 9999, 
                      display: 'flex', 
                      justifyContent: 'center',
                      backgroundColor: 'rgba(20, 20, 20, 0.95)',
                      boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
                      border: '1px solid rgba(255,255,255,0.1)'
                    }}
                  >
                    <button 
                      onClick={handleLogout}
                      style={{ 
                        background: 'transparent', 
                        border: 'none', 
                        color: '#ff4b4b', 
                        cursor: 'pointer', 
                        fontWeight: 600, 
                        padding: '0.5rem', 
                        width: '100%',
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem'
                      }}
                      onMouseOver={(e) => e.target.style.backgroundColor = 'rgba(255, 75, 75, 0.1)'}
                      onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
                    >
                      Logout
                      <LogOut size={18} className='fade-in' /> 
                    </button>
                  </div>
                )}
              </div>

              <div style={{ position: 'relative' }}>
                <button 
                  className="glass-card" 
                  style={{ padding: '0.75rem', borderRadius: '50%', position: 'relative', cursor: 'pointer' }}
                  onClick={() => {
                    setShowNotifications(!showNotifications);
                    setShowLogout(false);
                  }}
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span style={{ position: 'absolute', top: '-2px', right: '-2px', background: 'var(--error)', color: 'white', fontSize: '10px', width: '16px', height: '16px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', border: '2px solid #0d1117' }}>
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <div 
                    className="glass-card fade-in" 
                    style={{ 
                      position: 'absolute', 
                      top: 'calc(100% + 10px)', 
                      right: '0', 
                      width: '320px', 
                      maxHeight: '400px', 
                      overflowY: 'auto',
                      padding: '1rem', 
                      borderRadius: '1rem', 
                      zIndex: 9999, 
                      backgroundColor: 'rgba(20, 20, 20, 0.98)',
                      boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
                      border: '1px solid rgba(255,255,255,0.1)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <h4 style={{ margin: 0 }}>Notifications</h4>
                      {unreadCount > 0 && <button onClick={markAllAsRead} style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.75rem', cursor: 'pointer' }}>Mark all as read</button>}
                    </div>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {notifications.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-dim)', fontSize: '0.875rem' }}>No notifications yet</div>
                      ) : (
                        notifications.map(n => (
                          <div 
                            key={n.id} 
                            style={{ 
                              padding: '0.75rem', 
                              borderRadius: '0.75rem', 
                              background: n.is_read ? 'transparent' : 'rgba(99, 102, 241, 0.1)', 
                              border: '1px solid rgba(255,255,255,0.05)',
                              cursor: 'pointer',
                              position: 'relative'
                            }}
                            onClick={() => !n.is_read && markAsRead(n.id)}
                          >
                            <p style={{ margin: 0, fontSize: '0.875rem', lineHeight: '1.4' }}>{n.message}</p>
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)', marginTop: '0.25rem', display: 'block' }}>
                              {new Date(n.createdAt).toLocaleDateString()} at {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            {!n.is_read && <div style={{ position: 'absolute', top: '10px', right: '10px', width: '8px', height: '8px', borderRadius: '50%', background: 'var(--primary)' }}></div>}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </header>
        )}
        
        <Routes>
          <Route element={<ProtectedRoute />} >
          <Route path='/' element={<DashboardPage />} />
            <Route path='/dashboard' element={<DashboardPage />} />
            <Route path='/wallet' element={<WalletPage />} />
            <Route path='/stats' element={<StatsPage />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/subscription" element={<Subscription />} />
            <Route path="/groups" element={<Groups />} />
            <Route path="/groups/:groupId" element={<GroupDetails />} />
          </Route>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Registration />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
        </Routes>
      </main> 
      
    </div>
  );
}

export default App;
