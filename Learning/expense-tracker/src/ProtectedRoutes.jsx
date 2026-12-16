// ProtectedRoute.jsx
import { Link, Outlet } from 'react-router-dom';
import { useContext } from 'react';
import { Context } from './Context.jsx';

function ProtectedRoute() {
  const {token} = useContext(Context);
  return token ? <Outlet /> : <Link to="/login" replace />;
}
export default ProtectedRoute
