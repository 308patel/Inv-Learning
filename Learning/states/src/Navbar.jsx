import React, { useContext } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import './App.css'
import './index.css'
import { CartContext } from './context'

const IconCart = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
  </svg>
)
const IconHeart = ({ filled }) => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill={filled ? '#ff6584' : 'none'} stroke={filled ? '#ff6584' : 'currentColor'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
)
const IconBell = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
)


function Navbar() {
  const { cart, loggedInUser, setLoggedInUser } = useContext(CartContext);
  const navigate = useNavigate();
  const handleLogout = () => {
    localStorage.removeItem("loggedInUser")
    setLoggedInUser(false);
    navigate("/login");
  }
  return (
    <div className="ec-app">
      <div className="ec-header">
        <div className="ec-logo">⚡ ShopState</div>
        <div className="ec-nav">
          {loggedInUser && <NavLink to="/" className={({ isActive }) => isActive ? 'active' : ''}>Home</NavLink>}
          {loggedInUser && <NavLink to="/shop" className={({ isActive }) => isActive ? 'active' : ''}>Shop</NavLink>}
          {loggedInUser && <NavLink to="/contactus" className={({ isActive }) => isActive ? 'active' : ''}>Contact Us</NavLink>}
          {!loggedInUser ? (
            <NavLink to="/login" className={({ isActive }) => isActive ? 'active' : ''}>Login</NavLink>
          ) : (
            <a onClick={handleLogout} style={{ cursor: 'pointer' }}>Logout</a>
          )}
        </div>
        {loggedInUser ? (
          <div className="ec-header-right">
            <button className="ec-icon-btn" id="btn-notifications" aria-label="Notifications">
              <IconBell />
              <span className="ec-badge">3</span>
            </button>
            <NavLink to="/cart">
              <button className="ec-icon-btn" id="btn-cart-header" aria-label="Cart">
                <IconCart />
                {cart.length > 0 && <span className="ec-badge">{cart.length}</span>}
              </button>
            </NavLink>
            <div className="ec-avatar" id="avatar-user">JD</div>
          </div>
        ) : <Navigate to="/login" />}
      </div>

    </div>

  )
}

export default Navbar