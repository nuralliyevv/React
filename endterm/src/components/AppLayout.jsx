import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { ArrowRight, CloudOff, LogOut, Menu, Sprout } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

function Layout() {
  const { user, logout } = useAuth();
  const [online, setOnline] = useState(navigator.onLine);
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    addEventListener('online', on);
    addEventListener('offline', off);
    return () => {
      removeEventListener('online', on);
      removeEventListener('offline', off);
    };
  }, []);
  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/">
          <span className="brand-mark">
            <Sprout size={22} />
          </span>
          <span>
            urban<span>garden</span>
          </span>
        </Link>
        <button className="mobile-menu" onClick={() => setMenu(!menu)} aria-label="Menu">
          <Menu />
        </button>
        <nav className={menu ? 'nav open' : 'nav'}>
          <NavLink to="/plants">Plants</NavLink>
          <NavLink to="/about">About</NavLink>
          {user && (
            <>
              <NavLink to="/dashboard">My Garden</NavLink>
              <NavLink to="/beds">Beds</NavLink>
            </>
          )}
        </nav>
        <div className="top-actions">
          <span className={online ? 'status status-on' : 'status'}>
            {online ? <span className="status-dot" /> : <CloudOff size={14} />}{' '}
            {online ? 'Online' : 'Offline'}
          </span>
          {user ? (
            <>
              <Link className="profile-link" to="/profile">
                <span className="avatar">{(user.displayName || 'G')[0].toUpperCase()}</span>
                <span>{user.displayName}</span>
              </Link>
              <button className="icon-button" title="Log out" onClick={logout}>
                <LogOut size={17} />
              </button>
            </>
          ) : (
            <Link to="/login" className="button button-small">
              Log in
            </Link>
          )}
        </div>
      </header>
      <main className="page">
        <Outlet />
      </main>
      <footer>
        <Link className="brand footer-brand" to="/">
          <span className="brand-mark">
            <Sprout size={18} />
          </span>
          <span>
            urban<span>garden</span>
          </span>
        </Link>
        <span>A little green goes a long way.</span>
        <Link to="/about">
          How it works <ArrowRight size={14} />
        </Link>
      </footer>
    </div>
  );
}

export default Layout;
