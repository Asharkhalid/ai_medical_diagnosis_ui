import { Link, useNavigate } from 'react-router-dom';
import { Activity, LogIn, LogOut, User } from 'lucide-react';
import { useState, useEffect } from 'react';
import { getValidPayload, clearSession } from '../utils/auth';
import { useToast } from '../context/ToastContext';

const Navbar = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState(null);

  const checkAuth = () => {
    // A missing, malformed, or expired token is all treated the same way:
    // not logged in. Nothing here falls back to a default role.
    const payload = getValidPayload();
    if (payload) {
      setIsLoggedIn(true);
      setUserRole(payload.role);
    } else {
      clearSession();
      setIsLoggedIn(false);
      setUserRole(null);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  // Set up event listener for when login changes without full page reload
  useEffect(() => {
    window.addEventListener('storage', checkAuth);
    const interval = setInterval(checkAuth, 1000);
    return () => {
      window.removeEventListener('storage', checkAuth);
      clearInterval(interval);
    };
  }, []);

  const handleLogout = () => {
    clearSession();
    setIsLoggedIn(false);
    setUserRole(null);
    toast.success('Logged out successfully.');
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">
        <Activity size={28} color="var(--color-primary)" />
        <span>Vitality AI</span>
      </Link>

      <div className="nav-links">
        <Link to="/" className="nav-link">Home</Link>
        <Link to="/about" className="nav-link">About</Link>

        <Link to={isLoggedIn ? "/patient/dashboard" : "/"} state={isLoggedIn ? { tab: 'new' } : undefined} className="nav-link">Submit Symptoms</Link>

        {isLoggedIn && (
          <Link to="/patient/dashboard" state={{ tab: 'history' }} className="nav-link">History</Link>
        )}

        {isLoggedIn && (userRole === 2 || userRole === 3) && (
          <Link to="/doctor/dashboard" className="nav-link" style={{ color: 'var(--color-secondary)' }}>Doctor Console</Link>
        )}

        {isLoggedIn && userRole === 3 && (
          <Link to="/admin/dashboard" className="nav-link" style={{ color: 'var(--color-primary)' }}>Admin Console</Link>
        )}

        {!isLoggedIn ? (
          <Link to="/login" className="btn btn-primary">
            <LogIn size={18} />
            Login
          </Link>
        ) : (
          <>
            <Link to="/profile" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-secondary)', textDecoration: 'none' }}>
              <User size={20} />
              <span style={{ fontWeight: 600 }}>Profile</span>
            </Link>
            <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
              <LogOut size={18} />
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
