import React, { useState } from 'react';
import { Mail, Lock, User, UserPlus, ArrowLeft } from 'lucide-react';
import './App.css';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { registerUser } from './api/auth/authApi';

const Registration = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: ''
  })
  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    try {
      const response = await registerUser(form);
      
      if (response.data.status === 201 || response.data.status === 200 || response.status === 201 || response.status === 200) {
        toast.success(response.data.message || "Account created successfully!");
        
        
        navigate('/login');
      } else {
        toast.error(response.data.message || "Registration failed");
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || error.message || "An error occurred during registration");
    } finally {
      setForm({
        name: '',
        email: '',
        password: ''
      });
    }
  }
  return (
    <div className="auth-container">
      <div className="glass-card auth-card fade-in">
        <div className="auth-header">
          <div className="auth-logo">
            <div className="avatar" style={{ width: '60px', height: '60px', fontSize: '1.5rem', background: 'linear-gradient(45deg, #10b981, #3b82f6)' }}>E</div>
          </div>
          <h1>Create Account</h1>
          <p className="auth-subtitle">Join us to manage your expenses better</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <div className="input-wrapper">
              <User className="input-icon" size={18} />
              <input
                type="text"
                id="name"
                name="name"
                className="form-input with-icon"
                placeholder="John Doe"
                value={form.name}
                onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                required
              />
            </div>
          </div>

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
                value={form.email}
                onChange={(e) => setForm(prev => ({ ...prev, email: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-wrapper">
              <Lock className="input-icon" size={18} />
              <input
                type="password"
                id="password"
                name="password"
                className="form-input with-icon"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm(prev => ({ ...prev, password: e.target.value }))}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn-primary auth-btn" style={{ background: 'linear-gradient(to right, var(--primary), #818cf8)' }}>
            <span>Create Account</span>
            <UserPlus size={20} />
          </button>
        </form>


        <div className="auth-footer">
          <p>Already have an account? <span onClick={() => navigate('/login')} className="auth-link" style={{ cursor: 'pointer' }}><ArrowLeft size={14} style={{ marginRight: '4px' }} /> Back to login</span></p>
        </div>
      </div>

    </div>
  );
};

export default Registration;
