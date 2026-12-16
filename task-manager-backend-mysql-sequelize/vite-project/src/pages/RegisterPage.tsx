import React from 'react';
import {
  LockIcon,
  LogoCheckSquareIcon,
  MailIcon,
  UserIcon,
  UserPlusIcon,
} from '../components/Icons';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';

export function RegisterPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = React.useState({
    name: '',
    email: '',
    password: '',
  });
  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };
   const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try{
      const data = await axios.post('http://localhost:5000/api/auth/register',formData)
      if(data?.status === 201){
        toast.success('Account created successfully.');
        navigate('/login'); // Redirect to login page after successful registration
      }else{
        toast.error('Failed to create account.');
      }
    }catch(err){
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message || 'Failed to create account.');
      } else {
        toast.error('Error creating account.');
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
          <h1 className="auth-title">Create an account</h1>
          <p className="auth-subtitle">Start organizing your tasks in seconds.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="register-name">
              Full Name
            </label>
            <div className="input-with-icon">
              <UserIcon />
              <input
                id="register-name"
                type="text"
                placeholder="John Doe"
                minLength={2}
                maxLength={100}
                name='name'
                value={formData.name}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="register-email">
              Email
            </label>
            <div className="input-with-icon">
              <MailIcon />
              <input
                id="register-email"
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
            <label className="form-label" htmlFor="register-password">
              Password
            </label>
            <div className="input-with-icon">
              <LockIcon />
              <input
                id="register-password"
                type="password"
                placeholder="Create a password"
                name='password'
                value={formData.password}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary auth-submit-btn">
            <UserPlusIcon />
            <span>Create Account</span>
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
