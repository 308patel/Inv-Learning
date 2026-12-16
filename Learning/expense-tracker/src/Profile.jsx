import React, { useContext, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { User, Mail, Shield, Bell, LogOut, Camera, ChevronRight, Settings, CreditCard, Share } from 'lucide-react';
import './App.css';
import { Context } from './Context';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { getUserProfile, updateUserProfile, changePassword, updateEmailPreference } from './api/users/usersApi';

const Profile = () => {
  const navigate = useNavigate();
  const { user, token } = useContext(Context)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [userData, setUserData] = useState({})
  const [form, setForm] = useState({});
  const [passwordForm, setPasswordForm] = useState({});
  const fetchProfile = async () => {
    try{
    const res = await getUserProfile(localStorage.getItem('token'));
    if (res?.status === 200) {
      const profileData = {
        name: res?.data?.user?.name,
        email: res?.data?.user?.email,
        avatar: res?.data?.user?.avatar,
        bio: res?.data?.user?.bio,
        phone: res?.data?.user?.phone,
        location: res?.data?.user?.location,
        joined: dayjs(res?.data?.user?.createdAt).format('MMM YYYY'),
        role: "Premium Member",
        totalTransactions: res?.data?.totalTransactions || 0,
        totalSpent: res?.data?.totalSpent || 0,
        totalWallet: res?.data?.totalWallet || 0,
        is_email_receive: res?.data?.user?.is_email_receive
      };
      setUserData(profileData);
      setForm(profileData);
    }
  } catch (error) {
    console.error("Error fetching profile:", error);
    toast.error(error.response?.data?.message || "Failed to fetch profile");
  }
}
useEffect(() => {
  fetchProfile();
}, []);

const updateProfile = async () => {
  try {
    const res = await updateUserProfile(form, localStorage.getItem('token'));
    if (res.status === 200) {
      toast.success(res.data.message);
      setUserData({ ...userData, ...form });
    }
  } catch (error) {
    console.error("Error updating profile:", error);
    toast.error(error.response?.data?.message || "Failed to update profile");
  }
}

const handleChangePassword = async () => {
  try {
    const response = await changePassword(passwordForm, localStorage.getItem('token'));
    if (response.status == 200 || response.status == 201) {
      toast.success(response.data.message);
    }
  } catch (error) {
    toast.error(error?.response?.data?.message)
  }
}

const handleEmailPreferance = async () =>{
  try{

    const response = await updateEmailPreference(!userData.is_email_receive, token);

    if(response.status ==200){
      setUserData({ ...userData, is_email_receive: !userData.is_email_receive });
      toast.success(response.data.message);
      setIsEmailModalOpen(false); 
    }
    
  }catch(error){
    toast.error(error?.response?.data?.message);
    setIsEmailModalOpen(false); 
  }
}


const settingsOptions = [
  { icon: <User size={20} />, title: "Personal Information", desc: "Update your name and personal details", color: "#6366f1" },
  { icon: <Mail size={20} />, title: "Email Preferences", desc: "Manage your notification settings", color: "#10b981" },
  { icon: <Shield size={20} />, title: "Security & Password", desc: "Keep your account secure", color: "#f43f5e" },
  { icon: <CreditCard size={20} />, title: "Subscription Plan", desc: "View and manage your current plan", color: "#a855f7" },
];

return (
  <>
    <div className="profile-container fade-in">
      <div className="profile-header-section">
        <div className="glass-card profile-card">
          <div className="profile-cover"></div>
          <div className="profile-info-main">
            <div className="profile-avatar-wrapper">
              <div className="profile-avatar-large">
                {user?.avatar}
                <button className="avatar-edit-btn">
                  <Camera size={14} />
                </button>
              </div>
            </div>
            <div className="profile-text">
              <h2>{userData.name}</h2>
              <p className="profile-role">{userData.role}</p>
              <p className="profile-joined">Member since {userData.joined}</p>
            </div>
            <div className="profile-actions">
              <button
                className="btn-primary"
                style={{ display: 'flex', gap: '8px', alignItems: 'center' }}
                onClick={() => setIsEditModalOpen(true)}
              >
                <Settings size={18} />
                Edit Profile
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="profile-content-grid">
        <div className="settings-section">
          <h3 className="section-title">Account Settings</h3>
          <div className="settings-list">
            {settingsOptions.map((option, index) => (
              <div
                key={index}
                className="glass-card setting-item"
                onClick={() => {
                  if (option.title === "Personal Information") {
                    setIsEditModalOpen(true);
                  } else if (option.title === "Security & Password") {
                    setIsPasswordModalOpen(true);
                  } else if (option.title === "Email Preferences") {
                    setIsEmailModalOpen(true);
                  } else if (option.title === "Subscription Plan") {
                    navigate('/subscription');
                  }
                }}
              >
                <div className="setting-icon" style={{ backgroundColor: `${option.color}20`, color: option.color }}>
                  {option.icon}
                </div>
                <div className="setting-info">
                  <h4>{option.title}</h4>
                  <p>{option.desc}</p>
                </div>
                <ChevronRight className="setting-arrow" size={20} />
              </div>
            ))}
          </div>

          <button className="logout-btn">
            <LogOut size={20} />
            <span>Sign Out</span>
          </button>
        </div>

        <div className="stats-sidebar">
          <div className="glass-card stats-summary">
            <h3 className="section-title">Quick Stats</h3>
            <div className="stat-row">
              <span className="stat-label">Total Wallets</span>
              <span className="stat-value-small">{userData.totalWallet}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Total Transaction Amount</span>
              <span className="stat-value-small" style={{ color: 'var(--success)' }}>{userData.totalSpent}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Total Transactions</span>
              <span className="stat-value-small">{userData.totalTransactions}</span>
            </div>
          </div>

          <div className="glass-card referral-card">
            <div className="referral-icon">
              <Share size={24} color="var(--primary)" />
            </div>
            <h4>Share & Earn</h4>
            <p>Get rewards for inviting friends to Expense Tracker!</p>
            <button className="btn-outline">Share</button>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {isEditModalOpen && createPortal(
        <div className="modal-overlay" onClick={() => setIsEditModalOpen(false)} style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px', width: '100%', position: 'relative', zIndex: 100000, background: '#1e293b', padding: '2.5rem', borderRadius: '1.5rem', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
              <div>
                <h3 style={{ margin: 0, color: 'white', fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 600 }}>
                  <div style={{ padding: '0.5rem', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Settings size={22} color="#6366f1" />
                  </div>
                  Edit Profile
                </h3>
                <p style={{ margin: '0.5rem 0 0 0', color: 'var(--text-dim)', fontSize: '0.9rem' }}>Update your personal information and details</p>
              </div>
              <button
                className="modal-close-btn"
                onClick={() => setIsEditModalOpen(false)}
                style={{ background: 'rgba(255,255,255,0.05)', border: 'none', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', color: 'var(--text-dim)', cursor: 'pointer', transition: 'all 0.2s' }}
                onMouseOver={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = 'white'; }}
                onMouseOut={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = 'var(--text-dim)'; }}
              >
                &times;
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500, color: '#cbd5e1' }}>Full Name</label>
                <input type="text" value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} className="form-input" />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500, color: '#cbd5e1' }}>Email Address</label>
                <input type="email" value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} className="form-input" />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500, color: '#cbd5e1' }}>Phone Number</label>
                <input type="tel" value={form.phone || ''} placeholder="+1 234 567 8900" onChange={(e) => setForm({ ...form, phone: e.target.value })} className="form-input" />
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500, color: '#cbd5e1' }}>Location</label>
                <input type="text" value={form.location || ''} placeholder="New York, USA" onChange={(e) => setForm({ ...form, location: e.target.value })} className="form-input" />
              </div>
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500, color: '#cbd5e1' }}>Bio</label>
              <textarea rows="3" value={form.bio || ''} placeholder="Tell us about yourself..." className="form-input" style={{ resize: 'vertical' }} onChange={(e) => setForm({ ...form, bio: e.target.value })}></textarea>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '2.5rem' }}>
              <button style={{ flex: 1, padding: '0.875rem', borderRadius: '0.75rem', border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: 'white', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }} onClick={() => setIsEditModalOpen(false)}
                onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
              >
                Cancel
              </button>
              <button style={{ flex: 1, padding: '0.875rem', borderRadius: '0.75rem', background: '#6366f1', border: 'none', color: 'white', fontWeight: 600, cursor: 'pointer', boxShadow: '0 4px 14px 0 rgba(99, 102, 241, 0.39)', transition: 'all 0.2s' }} onClick={() => { setIsEditModalOpen(false); updateProfile() }}
                onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(99, 102, 241, 0.4)'; }}
                onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px 0 rgba(99, 102, 241, 0.39)'; }}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Change Password Modal */}
      {isPasswordModalOpen && createPortal(
        <div className="modal-overlay" onClick={() => setIsPasswordModalOpen(false)} style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '450px', width: '100%', position: 'relative', zIndex: 100000, background: '#1e293b', padding: '2rem', borderRadius: '1.5rem', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
              <div>
                <h3 style={{ margin: 0, color: 'white', fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 600 }}>
                  <div style={{ padding: '0.5rem', background: 'rgba(244, 63, 94, 0.1)', borderRadius: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Shield size={22} color="#f43f5e" />
                  </div>
                  Change Password
                </h3>
                <p style={{ margin: '0.5rem 0 0 0', color: 'var(--text-dim)', fontSize: '0.9rem' }}>Update your account security credentials</p>
              </div>
              <button
                className="modal-close-btn"
                onClick={() => setIsPasswordModalOpen(false)}
                style={{ background: 'rgba(255,255,255,0.05)', border: 'none', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', color: 'var(--text-dim)', cursor: 'pointer', transition: 'all 0.2s' }}
                onMouseOver={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = 'white'; }}
                onMouseOut={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = 'var(--text-dim)'; }}
              >
                &times;
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500, color: '#cbd5e1' }}>Current Password</label>
                <input type="password" placeholder="Enter current password" className="form-input" onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })} />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500, color: '#cbd5e1' }}>New Password</label>
                <input type="password" placeholder="Enter new password" className="form-input" onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500, color: '#cbd5e1' }}>Confirm New Password</label>
                <input type="password" placeholder="Confirm new password" className="form-input" onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '2.5rem' }}>
              <button style={{ flex: 1, padding: '0.875rem', borderRadius: '0.75rem', border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: 'white', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }} onClick={() => setIsPasswordModalOpen(false)}
                onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
              >
                Cancel
              </button>
              <button style={{ flex: 1, padding: '0.875rem', borderRadius: '0.75rem', background: '#f43f5e', border: 'none', color: 'white', fontWeight: 600, cursor: 'pointer', boxShadow: '0 4px 14px 0 rgba(244, 63, 94, 0.39)', transition: 'all 0.2s' }} onClick={() => { setIsPasswordModalOpen(false); handleChangePassword(); }}
                onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(244, 63, 94, 0.4)'; }}
                onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px 0 rgba(244, 63, 94, 0.39)'; }}
              >
                Update Password
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Email Preferences Modal */}
      {isEmailModalOpen && createPortal(
        <div className="modal-overlay" onClick={() => setIsEmailModalOpen(false)} style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '450px', width: '100%', position: 'relative', zIndex: 100000, background: '#1e293b', padding: '2rem', borderRadius: '1.5rem', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
              <div>
                <h3 style={{ margin: 0, color: 'white', fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 600 }}>
                  <div style={{ padding: '0.5rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Mail size={22} color="#10b981" />
                  </div>
                  Email Preferences
                </h3>
                <p style={{ margin: '0.5rem 0 0 0', color: 'var(--text-dim)', fontSize: '0.9rem' }}>Manage your notification settings</p>
              </div>
              <button
              value={userData.isEmailUpdates}
                className="modal-close-btn"
                onClick={() => setIsEmailModalOpen(false)}
                style={{ background: 'rgba(255,255,255,0.05)', border: 'none', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', color: 'var(--text-dim)', cursor: 'pointer', transition: 'all 0.2s' }}
                onMouseOver={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = 'white'; }}
                onMouseOut={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = 'var(--text-dim)'; }}
              >
                &times;
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.5rem', background: '#0f172a', borderRadius: '1rem', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div>
                <h4 style={{ margin: '0 0 0.25rem 0', color: 'white', fontSize: '1rem' }}>Receive all email updates</h4>
                <p style={{ margin: 0, color: 'var(--text-dim)', fontSize: '0.85rem' }}>Get notified about your account activity and updates.</p>
              </div>
              
              <div 
                onClick={() => handleEmailPreferance()}
                style={{
                  width: '44px',
                  height: '24px',
                  background: userData.is_email_receive ? '#10b981' : 'rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  position: 'relative',
                  cursor: 'pointer',
                  transition: 'background 0.3s'
                }}
              >
                <div 
                  style={{
                    width: '20px',
                    height: '20px',
                    background: 'white',
                    borderRadius: '50%',
                    position: 'absolute',
                    top: '2px',
                    left: userData.is_email_receive ? '22px' : '2px',
                    transition: 'left 0.3s',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '2.5rem' }}>
              <button style={{ flex: 1, padding: '0.875rem', borderRadius: '0.75rem', border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: 'white', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }} onClick={() => setIsEmailModalOpen(false)}
                onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
              >
                Close
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      <style jsx="true">{`
        .profile-container {
          max-width: 1000px;
          margin: 0 auto;
          padding-bottom: 4rem;
        }
        .profile-header-section {
          margin-bottom: 2rem;
        }
        .profile-card {
          padding: 0 !important;
          overflow: hidden;
        }
        .profile-cover {
          height: 120px;
          background: linear-gradient(135deg, var(--primary), #a855f7);
          opacity: 0.6;
        }
        .profile-info-main {
          padding: 0 2rem 2rem;
          display: flex;
          align-items: flex-end;
          gap: 2rem;
          margin-top: -60px;
        }
        .profile-avatar-wrapper {
          position: relative;
        }
        .profile-avatar-large {
          width: 120px;
          height: 120px;
          border-radius: 30px;
          background: #1e293b;
          border: 4px solid #0d1117;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 3rem;
          font-weight: 700;
          color: white;
          box-shadow: 0 10px 25px rgba(0,0,0,0.3);
        }
        .avatar-edit-btn {
          position: absolute;
          bottom: -5px;
          right: -5px;
          width: 32px;
          height: 32px;
          background: var(--primary);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          border: 3px solid #0d1117;
          cursor: pointer;
          transition: transform 0.2s;
        }
        .avatar-edit-btn:hover {
          transform: scale(1.1);
        }
        .profile-text {
          flex: 1;
        }
        .profile-text h2 {
          font-size: 1.75rem;
          margin-bottom: 0.25rem;
          position: relative;
        }
        .profile-role {
          color: var(--primary);
          font-weight: 600;
          font-size: 0.875rem;
        }
        .profile-joined {
          color: var(--text-dim);
          font-size: 0.8125rem;
        }
        .profile-content-grid {
          display: grid;
          grid-template-columns: 1fr 320px;
          gap: 2rem;
        }
        @media (max-width: 900px) {
          .profile-content-grid {
            grid-template-columns: 1fr;
          }
          .profile-info-main {
            flex-direction: column;
            align-items: center;
            text-align: center;
            padding-bottom: 2rem;
          }
        }
        .section-title {
          font-size: 1.25rem;
          margin-bottom: 1.5rem;
          color: white;
        }
        .settings-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          margin-bottom: 2rem;
        }
        .setting-item {
          display: flex;
          align-items: center;
          gap: 1.25rem;
          padding: 1.25rem !important;
          cursor: pointer;
        }
        .setting-item:hover {
          background: rgba(255, 255, 255, 0.08);
          transform: translateX(5px);
        }
        .setting-icon {
          width: 48px;
          height: 48px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .setting-info {
          flex: 1;
        }
        .setting-info h4 {
          font-size: 1rem;
          margin-bottom: 0.125rem;
        }
        .setting-info p {
          font-size: 0.8125rem;
          color: var(--text-dim);
        }
        .setting-arrow {
          color: var(--text-dim);
          opacity: 0.5;
        }
        .logout-btn {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          padding: 1rem;
          border-radius: 1rem;
          color: var(--error);
          background: rgba(244, 63, 94, 0.05);
          border: 1px solid rgba(244, 63, 94, 0.1);
          font-weight: 600;
          transition: all 0.2s;
        }
        .logout-btn:hover {
          background: rgba(244, 63, 94, 0.1);
          border-color: var(--error);
        }
        .stat-row {
          display: flex;
          justify-content: space-between;
          padding: 0.875rem 0;
          border-bottom: 1px solid var(--border);
        }
        .stat-row:last-child {
          border-bottom: none;
        }
        .stat-value-small {
          font-weight: 700;
          font-family: 'Outfit', sans-serif;
        }
        .referral-card {
          margin-top: 1.5rem;
          text-align: center;
          padding: 2rem !important;
        }
        .referral-icon {
          width: 60px;
          height: 60px;
          background: rgba(99, 102, 241, 0.1);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1rem;
        }
        .referral-card h4 {
          margin-bottom: 0.5rem;
        }
        .referral-card p {
          font-size: 0.8125rem;
          color: var(--text-dim);
          margin-bottom: 1.5rem;
        }
        .btn-outline {
          width: 100%;
          padding: 0.75rem;
          border-radius: 0.75rem;
          border: 1px solid var(--border);
          color: white;
          font-weight: 600;
          transition: all 0.2s;
        }
        .btn-outline:hover {
          background: rgba(255, 255, 255, 0.05);
          border-color: var(--text-dim);
        }
      `}</style>
    </div>
  </>
);
};

export default Profile;
