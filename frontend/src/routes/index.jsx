import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from '../layouts/AppLayout.jsx';
import PublicLayout from '../layouts/PublicLayout.jsx';
import Dashboard from '../pages/Dashboard.jsx';
import ExerciseLibrary from '../pages/ExerciseLibrary.jsx';
import ExerciseTracking from '../pages/ExerciseTracking.jsx';
import FitnessGoals from '../pages/FitnessGoals.jsx';
import Login from '../pages/Login.jsx';
import ProgressMonitoring from '../pages/ProgressMonitoring.jsx';
import Signup from '../pages/Signup.jsx';
import WorkoutManagement from '../pages/WorkoutManagement.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';

/**
 * Application route definitions.
 */
function AppRoutes() {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const isAuthenticated = Boolean(token);

  const handleLogin = (newToken, user) => {
    localStorage.setItem('token', newToken);
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    }
    setToken(newToken);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
  };

  useEffect(() => {
    const onUnauthorized = () => handleLogout();
    window.addEventListener('auth:unauthorized', onUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', onUnauthorized);
  }, []);

  return (
    <Routes>
      <Route
        path="/"
        element={
          <Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />
        }
      />

      <Route element={<PublicLayout />}>
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="/signup" element={<Signup />} />
      </Route>

      <Route element={<ProtectedRoute isAuthenticated={isAuthenticated} />}>
        <Route element={<AppLayout onLogout={handleLogout} />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/exercise-library" element={<ExerciseLibrary />} />
          <Route path="/workout-management" element={<WorkoutManagement />} />
          <Route path="/exercise-tracking" element={<ExerciseTracking />} />
          <Route
            path="/progress-monitoring"
            element={<ProgressMonitoring />}
          />
          <Route path="/fitness-goals" element={<FitnessGoals />} />
        </Route>
      </Route>

      <Route
        path="*"
        element={
          <Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />
        }
      />
    </Routes>
  );
}

export default AppRoutes;
