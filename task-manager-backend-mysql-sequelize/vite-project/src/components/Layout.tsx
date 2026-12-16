import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';

export default function Layout() {
  return (
    <div className="app-shell">
      <Navbar />
      <div className="workspace-body">
        <Sidebar />
        <Outlet />
      </div>
    </div>
  );
}