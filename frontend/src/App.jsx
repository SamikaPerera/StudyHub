import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute  from './routes/ProtectedRoute';
import AdminRoute      from './routes/AdminRoute';
import Layout          from './components/layout/Layout';

import Login           from './pages/auth/Login';
import Register        from './pages/auth/Register';
import Dashboard       from './pages/Dashboard';
import Notes           from './pages/Notes';
import Tasks           from './pages/Tasks';
import Schedule        from './pages/Schedule';
import Resources       from './pages/Resources';
import PomodoroPage    from './pages/PomodoroPage';
import Profile         from './pages/Profile';
import AdminDashboard  from './pages/admin/AdminDashboard';

const App = () => (
  <Routes>
    {/* Public */}
    <Route path="/login"    element={<Login />} />
    <Route path="/register" element={<Register />} />
    <Route path="/"         element={<Navigate to="/dashboard" replace />} />

    {/* Protected student routes */}
    <Route element={<ProtectedRoute />}>
      <Route element={<Layout><Dashboard /></Layout>}    path="/dashboard" />
      <Route element={<Layout><Notes /></Layout>}        path="/notes" />
      <Route element={<Layout><Tasks /></Layout>}        path="/tasks" />
      <Route element={<Layout><Schedule /></Layout>}     path="/schedule" />
      <Route element={<Layout><Resources /></Layout>}    path="/resources" />
      <Route element={<Layout><PomodoroPage /></Layout>} path="/pomodoro" />
      <Route element={<Layout><Profile /></Layout>}      path="/profile" />
    </Route>

    {/* Admin only */}
    <Route element={<AdminRoute />}>
      <Route element={<Layout><AdminDashboard /></Layout>} path="/admin" />
    </Route>

    {/* Fallback */}
    <Route path="*" element={<Navigate to="/dashboard" replace />} />
  </Routes>
);

export default App;
