import axios from 'axios';
import toast from 'react-hot-toast';
import {
  LockIcon,
  LogInIcon,
  LogoCheckSquareIcon,
  MailIcon,
} from '../components/Icons';
import { Link, useNavigate } from 'react-router-dom';
import React, { useContext } from 'react';
import { AuthContext } from '../context/authContext';

export function LoginPage() {
  const navigate = useNavigate();
  const authContext = useContext(AuthContext);
  if (!authContext) {
    throw new Error('LoginPage must be used within AuthProvider');
  }
  const { login } = authContext;

  const [formData, setFormData] = React.useState({
    email: '',
    password: '',
  });

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  }
  const handleSubmit =async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try{
      const response = await axios.post('http://localhost:5000/api/auth/login', formData);
      if(response?.status === 200 && response.data?.data?.token && response.data?.data?.user){
        login(response.data.data.user, response.data.data.token);
        toast.success('Logged in successfully.');
        navigate('/dashboard');
      }else{
        toast.error('Failed to log in.');
      }
    }catch(err){
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message || 'Invalid email or password.');
      } else {
        toast.error('Error logging in.');
      }
    }
  }
  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-brand">
            <span className="brand-icon">
              <LogoCheckSquareIcon />
            </span>
            <span>TaskFlow</span>
          </div>
          <h1 className="auth-title">Welcome back</h1>
          <p className="auth-subtitle">Sign in to manage your tasks and deadlines.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="login-email">
              Email
            </label>
            <div className="input-with-icon">
              <MailIcon />
              <input
                id="login-email"
                type="email"
                placeholder="you@example.com"
                maxLength={150}
                name='email'
                value={formData.email}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-password">
              Password
            </label>
            <div className="input-with-icon">
              <LockIcon />
              <input
                id="login-password"
                type="password"
                placeholder="Enter your password"
                minLength={8}
                name='password'
                value={formData.password}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary auth-submit-btn">
            <LogInIcon />
            <span>Sign In</span>
          </button>
        </form>

        <div className="auth-footer">
          Don&apos;t have an account? <Link to="/register">Create one</Link>
        </div>
      </div>
    </div>
  );
}
