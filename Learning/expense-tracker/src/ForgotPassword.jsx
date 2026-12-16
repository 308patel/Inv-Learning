import React, { useState } from 'react';
import { Mail, ArrowLeft, Send, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import './App.css';
import { forgotPassword } from './api/auth/authApi';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await forgotPassword(email);
      if (response.status === 200) {
        setSubmitted(true);
        toast.success(response.data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="auth-container">
        <div className="glass-card auth-card fade-in">
          <div className="auth-header">
            <div className="auth-logo">
              <div className="avatar" style={{ width: '60px', height: '60px', fontSize: '1.5rem', background: 'var(--success)' }}>
                <CheckCircle size={30} color="white" />
              </div>
            </div>
            <h1>Check Your Email</h1>
            <p className="auth-subtitle">We've sent a password reset link to <strong>{email}</strong></p>
          </div>
          <div className="auth-footer">
            <button className="btn-secondary auth-btn" onClick={() => navigate('/login')}>
              <ArrowLeft size={18} />
              <span>Back to Login</span>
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
          <h1>Forgot Password?</h1>
          <p className="auth-subtitle">No worries, we'll send you reset instructions</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <div className="input-wrapper">
              <Mail className="input-icon" size={18} />
              <input 
                type="email" 
                id="email" 
                name="email"
                className="form-input with-icon"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
              />
            </div>
          </div>

          <button type="submit" className="btn-primary auth-btn" disabled={loading}>
            {loading ? (
              <span>Sending...</span>
            ) : (
              <>
                <span>Reset Password</span>
                <Send size={18} />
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

export default ForgotPassword;
