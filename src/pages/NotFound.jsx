import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="container flex-center" style={{ minHeight: '60vh' }}>
      <div className="card glass" style={{ textAlign: 'center', maxWidth: '440px' }}>
        <Compass size={44} color="var(--color-primary)" style={{ margin: '0 auto 1rem' }} />
        <h2 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Page not found</h2>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem' }}>
          The page you're looking for doesn't exist or may have moved.
        </p>
        <Link to="/" className="btn btn-primary">Back to Home</Link>
      </div>
    </div>
  );
};

export default NotFound;
