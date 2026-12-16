import React, { useContext, useEffect, useState } from 'react'
import { CartContext } from './context.jsx'
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import './Login.css';

function Login() {
  const { setLoggedInUser, setToken, setUser } = useContext(CartContext);
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: '',
    password: ''
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:5001/api/users/login', form);
      if (response.status === 200) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        localStorage.setItem("loggedInUser", "true");
        
        setToken(response.data.token);
        setUser(response.data.user);
        setLoggedInUser(true);
        
        toast.success(response.data.message || "Logged in successfully!");
        navigate("/");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Login failed");
    }
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">⚡ ShopState</div>
          <h1 className="login-title">Welcome Back</h1>
          <p className="login-subtitle">Please enter your details to sign in</p>
        </div>

        <form className="login-form" onSubmit={handleLogin}>
          <div className="login-group">
            <label htmlFor="email">Email Address</label>
            <input 
              type="email" 
              id="email" 
              name="email"
              className="login-input" 
              placeholder="name@example.com"
              value={form.email}
              onChange={(e) => setForm(prev => ({ ...prev, email: e.target.value }))}
              required
            />
          </div>
          <div className="login-group">
            <label htmlFor="password">Password</label>
            <input 
              type="password" 
              id="password" 
              name="password"
              className="login-input" 
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm(prev => ({ ...prev, password: e.target.value }))}
              required
              />
          </div>
          <button type="submit" className="login-btn">Sign In</button>
        </form>

        <div className="login-footer">
          Don't have an account? <a href="#">Create one</a>
        </div>
      </div>
    </div>
  )
}

export default Login