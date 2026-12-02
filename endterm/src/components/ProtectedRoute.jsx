import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function Protected() {
  const { user, loading } = useAuth();
  if (loading)
    return (
      <div className="loading-screen">
        <span className="loader" />
      </div>
    );
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

export default Protected;
