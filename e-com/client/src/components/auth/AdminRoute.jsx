import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated, selectCurrentUser } from '../../store/slices/authSlice';

const AdminRoute = () => {
  debugger
  const isAuth = useSelector(selectIsAuthenticated);
  const user = useSelector(selectCurrentUser);
  if (!isAuth) return <Navigate to="/login" replace />;
  if (user?.role !== 'admin' && user?.role !== 'seller') return <Navigate to="/" replace />;
  return <Outlet />;
};

export default AdminRoute;
