import React, { useState } from 'react';
import { Lock, ArrowLeft, Save, CheckCircle } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import './App.css';
import { resetPassword } from './api/auth/authApi';

const ResetPassword = () => {
  const navigate = useNavigate();
  const { token } = useParams();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      return toast.error("Passwords do not match");
    }
    if (password.length < 6) {
      return toast.error("Password must be at least 6 characters long");
    }

    setLoading(true);
    try {
      const response = await resetPassword(token, password);
      if (response.status === 200) {
        setSuccess(true);
        toast.success(response.data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="auth-container">
        <div className="glass-card auth-card fade-in">
          <div className="auth-header">
            <div className="auth-logo">
              <div className="avatar" style={{ width: '60px', height: '60px', fontSize: '1.5rem', background: 'var(--success)' }}>
                <CheckCircle size={30} color="white" />
              </div>
            </div>
            <h1>Password Reset!</h1>
            <p className="auth-subtitle">Your password has been successfully reset. You can now log in with your new password.</p>
          </div>
          <div className="auth-footer">
            <button className="btn-primary auth-btn" onClick={() => navigate('/login')}>
              <span>Login Now</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="glass-card auth-card fade-in">
        <div className="auth-header">
          <div className="auth-logo">
            <div className="avatar" style={{ width: '60px', height: '60px', fontSize: '1.5rem' }}>E</div>
          </div>
          <h1>Reset Password</h1>
          <p className="auth-subtitle">Enter your new password below</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="password">New Password</label>
            <div className="input-wrapper">
              <Lock className="input-icon" size={18} />
              <input 
                type="password" 
                id="password" 
                className="form-input with-icon"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required 
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm New Password</label>
            <div className="input-wrapper">
              <Lock className="input-icon" size={18} />
              <input 
                type="password" 
                id="confirmPassword" 
                className="form-input with-icon"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required 
              />
            </div>
          </div>

          <button type="submit" className="btn-primary auth-btn" disabled={loading}>
            {loading ? (
              <span>Updating...</span>
            ) : (
              <>
                <span>Save New Password</span>
                <Save size={18} />
              </>
            )}
          </button>
        </form>

        <div className="auth-footer">
          <p onClick={() => navigate('/login')} className="auth-link" style={{ cursor: 'pointer' }}>
            <ArrowLeft size={14} /> Back to Login
          </p>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
