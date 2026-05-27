import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar  from './Navbar';

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/notes':     'My Notes',
  '/tasks':     'Tasks',
  '/schedule':  'Schedule',
  '/resources': 'Resources',
  '/pomodoro':  'Pomodoro Timer',
  '/profile':   'Profile',
  '/admin':     'Admin Dashboard',
};

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const title = pageTitles[pathname] || 'StudyHub';

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Navbar onMenuClick={() => setSidebarOpen(true)} title={title} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
