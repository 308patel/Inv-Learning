import React, { useState } from 'react';
import { Mail, Lock, LogIn, ArrowRight } from 'lucide-react';
import './App.css';
import { useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { Context } from './Context.jsx';
import toast from 'react-hot-toast';
import { loginUser } from './api/auth/authApi';

const Login = () => {
  const navigate = useNavigate();
  const {token, user, setToken, setUser} = useContext(Context); 
    const [form, setForm] = useState({
      email: '',  
      password: ''
    })
  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    try {
      const response = await loginUser(form);
      if(response.status==200){
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        setUser(response.data.user);
        setToken(response.data.token);
        navigate('/dashboard');
        toast.success(response.data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Login failed");
    } finally {
      setForm({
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
            <div className="avatar" style={{ width: '60px', height: '60px', fontSize: '1.5rem' }}>E</div>
          </div>
          <h1>Welcome Back</h1>
          <p className="auth-subtitle">Log in to your account to continue</p>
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
                value={form.email}
                onChange={(e)=>setForm(prev => ({...prev, email:e.target.value}))}
                required 
              />
            </div>
          </div>
          <div className="form-group">
            <div className="label-row">
              <label htmlFor="password">Password</label>
              <span onClick={() => navigate('/forgot-password')} className="forgot-password" style={{ cursor: 'pointer' }}>Forgot password?</span>
            </div>
            <div className="input-wrapper">
              <Lock className="input-icon" size={18} />
              <input 
                type="password" 
                id="password" 
                name="password"
                className="form-input with-icon" 
                placeholder="••••••••"
                value={form.password}
                onChange={(e)=>setForm(prev => ({...prev, password:e.target.value}))}
                required 
              />
            </div>
          </div>

          <button type="submit" className="btn-primary auth-btn">
            <span>Sign In</span>
            <LogIn size={20} />
          </button>
        </form>

        <div className="auth-footer">
          <p>Don't have an account? <span onClick={() => navigate('/register')} className="auth-link" style={{ cursor: 'pointer' }}>Create an account <ArrowRight size={14} /></span></p>
        </div>
      </div>
    </div>
  );
};

export default Login;
