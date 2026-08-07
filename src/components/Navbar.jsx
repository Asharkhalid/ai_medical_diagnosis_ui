import { Link } from 'react-router-dom';
import { Activity, LogIn, UserPlus } from 'lucide-react';

const Navbar = () => {
  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">
        <Activity size={28} color="var(--color-primary)" />
        <span>Vitality AI</span>
      </Link>
      
      <div className="nav-links">
        <Link to="/patient/dashboard" className="nav-link">Patient</Link>
        <Link to="/doctor/dashboard" className="nav-link">Doctor</Link>
        <Link to="/admin/dashboard" className="nav-link">Admin</Link>
        
        <Link to="/login" className="btn btn-secondary">
          <LogIn size={18} />
          Login
        </Link>
        <Link to="/register" className="btn btn-primary">
          <UserPlus size={18} />
          Register
        </Link>
      </div>
    </nav>
  );
};

export default Navbar;
