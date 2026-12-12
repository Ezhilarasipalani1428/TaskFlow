import { Toaster } from 'react-hot-toast';
import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './layouts/AppLayout';
import Calendar from './pages/Calendar';
import Completed from './pages/Completed';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import Register from './pages/Register';
import Settings from './pages/Settings';
import Tasks from './pages/Tasks';
import Upcoming from './pages/Upcoming';
import { useTheme } from './context/ThemeContext';

export default function App() {
  const { theme } = useTheme();

  return (
    <>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<Dashboard />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/upcoming" element={<Upcoming />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/completed" element={<Completed />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/404" element={<NotFound />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Route>
      </Routes>

      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 3200,
          className:
            '!rounded-xl !border !border-ink-200 !bg-white !px-3.5 !py-2.5 !text-[13px] !text-ink-800 !shadow-lift dark:!border-white/10 dark:!bg-ink-900 dark:!text-ink-100',
          success: { iconTheme: { primary: '#3f9e6b', secondary: '#fff' } },
          error: { iconTheme: { primary: '#c2534f', secondary: '#fff' } },
          style: theme === 'dark' ? { background: '#16171d', color: '#eeeef2' } : undefined,
        }}
      />
    </>
  );
}
