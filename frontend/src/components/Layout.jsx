import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Map, Heart, LayoutDashboard, LogOut, Globe } from 'lucide-react';
import toast from 'react-hot-toast';
import './Layout.css';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out safely ✈️');
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <Globe size={28} className="logo-icon" />
          <span>Wanderlist</span>
        </div>

        <nav className="sidebar-nav">
          <NavLink to="/dashboard" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
            <LayoutDashboard size={20} /> Dashboard
          </NavLink>
          <NavLink to="/wishlist" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
            <Heart size={20} /> My Wishlist
          </NavLink>
          <NavLink to="/map" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
            <Map size={20} /> Explore Map
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="user-avatar">{user?.name?.[0]?.toUpperCase()}</div>
            <span>{user?.name}</span>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}