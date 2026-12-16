// ProtectedRoute.jsx
import { Link, Navigate, Outlet } from 'react-router-dom';
import { useContext } from 'react';
import { CartContext } from './context.jsx';

function ProtectedRoute() {
  const {loggedInUser} = useContext(CartContext);
  console.log("pro", loggedInUser)
  const isLoggedIn = loggedInUser;
  return isLoggedIn ? <Outlet />: <Link to="/login" />;
}
export default ProtectedRoute
