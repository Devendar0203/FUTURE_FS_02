import { Navigate } from 'react-router-dom';

/**
 * ProtectedRoute — wraps routes that require authentication.
 * Redirects to login page if no valid JWT is found in localStorage.
 */
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('crm_token');

  if (!token) {
    return <Navigate to="/" replace />;
  }

  // Basic JWT expiry check (without verifying signature)
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    if (payload.exp && Date.now() / 1000 > payload.exp) {
      localStorage.removeItem('crm_token');
      localStorage.removeItem('crm_user');
      return <Navigate to="/" replace />;
    }
  } catch {
    localStorage.removeItem('crm_token');
    localStorage.removeItem('crm_user');
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
