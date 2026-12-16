import React, { useState, useContext } from 'react'
import SidebarItem from './Sidebar'
import { LayoutDashboard, TrendingUp, User, User2Icon, UserCog, UserCog2, UserCog2Icon, UserPen, UserPenIcon, Wallet, X, LogOut, Star, Users } from 'lucide-react'
import { Link, Navigate, NavLink, useNavigate } from 'react-router-dom'
import {Context} from './Context.jsx';


const Navbar = ({ isOpen, setIsOpen }) => {
    const {user, token, setToken, setUser, page, setPage} = useContext(Context);
    const [showLogout, setShowLogout] = useState(false);
    const navigate = useNavigate();

    const handleLogout = () => {
      setToken(null);
      setUser(null);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setShowLogout(false);
      navigate('/login');
    };
    return (
        <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
            <div className="logo heading-font" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '3rem', color: 'var(--primary)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '1.5rem', fontWeight: 800 }}>
                    <Wallet size={28} />
                    <span className="logo-text">EXPENSIFY</span>
                </div>
                <button 
                    className="mobile-close-btn" 
                    onClick={() => setIsOpen(false)} 
                    style={{ display: 'none', background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}
                >
                    <X size={24} />
                </button>
            </div>

            <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {token ? <>
                <NavLink to="/dashboard" onClick={()=> { setPage('Dashboard'); setIsOpen(false); }}><SidebarItem icon={<LayoutDashboard size={20} />} label="Dashboard" /></NavLink>
                <NavLink to="/wallet" onClick={()=> { setPage('Wallet'); setIsOpen(false); }}><SidebarItem icon={<Wallet size={20} />} label="Wallets" /></NavLink>
                <NavLink to="/stats" onClick={()=> { setPage('Stats'); setIsOpen(false); }}><SidebarItem icon={<TrendingUp size={20} />} label="Statistics" /></NavLink>
                <NavLink to="/groups" onClick={()=> { setPage('Groups'); setIsOpen(false); }}><SidebarItem icon={<Users size={20} />} label="Groups" /></NavLink>
                <NavLink to="/subscription" onClick={()=> { setPage('Subscription'); setIsOpen(false); }}><SidebarItem icon={<Star size={20} />} label="Subscription" /></NavLink>
                <NavLink to="/profile" onClick={()=> { setPage('Profile'); setIsOpen(false); }}><SidebarItem icon={<User size={20} />} label="Profile" /></NavLink>
              </>
                :<>  
                <NavLink to="/login" onClick={() => setIsOpen(false)}><SidebarItem icon={<User size={20} />} label="Login" /></NavLink>
                <NavLink to="/register" onClick={() => setIsOpen(false)}><SidebarItem icon={<UserPen size={20} />} label="Register" /></NavLink>
                </>}
            </nav>

            <div className="pro-plan-box" style={{ marginTop: 'auto' }}>
                <div className="glass-card" style={{ padding: '1rem', background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Plan</p>
                    <p style={{ fontWeight: 600 }}>Pro Account</p>
                    <button onClick={() => { navigate('/subscription'); setPage('Subscription'); setIsOpen(false); }} style={{ color: 'var(--primary)', fontSize: '0.8125rem', marginTop: '0.5rem', fontWeight: 600, background: 'transparent', border: 'none', cursor: 'pointer', padding: 0 }}>Upgrade Now</button>
                </div>
            </div>

            {token && (
              <div className="user-profile mobile-profile" style={{ marginTop: '1rem' }}>
                <div style={{ position: 'relative', width: '100%' }}>
                  <div 
                    className="glass-card" 
                    style={{ padding: '0.75rem', borderRadius: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'center', cursor: 'pointer', justifyContent: 'space-between' }}
                    onClick={() => setShowLogout(!showLogout)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div className="avatar" style={{ width: '35px', height: '35px' }}>{user?.avatar}</div>
                      <span style={{ fontSize: '0.875rem', fontWeight: 500, color: 'white' }}>{user?.name}</span>
                    </div>
                    <LogOut size={16} color="var(--text-dim)" />
                  </div>
                  
                  { showLogout && (
                    <div 
                      className="glass-card fade-in" 
                      style={{ 
                        position: 'absolute', 
                        bottom: 'calc(100% + 10px)', 
                        left: '0', 
                        width: '100%', 
                        padding: '0.5rem', 
                        borderRadius: '0.75rem', 
                        zIndex: 9999, 
                        display: 'flex', 
                        justifyContent: 'center',
                        backgroundColor: 'rgba(20, 20, 20, 0.95)',
                        boxShadow: '0 -10px 25px rgba(0,0,0,0.5)',
                        border: '1px solid rgba(255,255,255,0.1)'
                      }}
                    >
                      <button 
                        onClick={() => { handleLogout(); setIsOpen(false); }}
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
                      >
                        Logout
                        <LogOut size={18} /> 
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
            {!token && token !=null && <Navigate to={'/login'} />}
        </aside>
    )
}

export default Navbar