import { Navigate } from 'react-router-dom';
import { useEffect, useRef } from 'react';
import { getValidPayload, clearSession } from '../utils/auth';
import { useToast } from '../context/ToastContext';

// Guards a route against three cases: no token, an expired token, and a
// token whose role isn't allowed here. All three send the visitor to
// /login (or home, for a wrong-role visitor) instead of rendering the
// page underneath.
const ProtectedRoute = ({ children, roles }) => {
  const toast = useToast();
  const payload = getValidPayload();
  const notifiedRef = useRef(false);

  const allowed = payload && (!roles || roles.includes(payload.role));

  useEffect(() => {
    if (notifiedRef.current || allowed) return;
    notifiedRef.current = true;

    if (!payload) {
      clearSession();
      toast.error('Please log in to continue.');
    } else {
      toast.error("You don't have permission to view that page.");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allowed]);

  if (!payload) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(payload.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
