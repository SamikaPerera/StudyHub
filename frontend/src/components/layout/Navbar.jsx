import { Menu, Sun, Moon, Bell } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useState, useEffect } from 'react';
import { getNotifications, markNotifsRead } from '../../api/profileApi';
import { formatRelative } from '../../utils/helpers';

const Navbar = ({ onMenuClick, title }) => {
  const { theme, toggle }              = useTheme();
  const { user }                       = useAuth();
  const [notifOpen, setNotifOpen]      = useState(false);
  const [notifications, setNotifications] = useState([]);
  const unread = notifications.filter((n) => !n.is_read).length;

  useEffect(() => {
    getNotifications().then((r) => setNotifications(r.data.notifications || [])).catch(() => {});
  }, []);

  const openNotif = async () => {
    setNotifOpen((p) => !p);
    if (!notifOpen && unread > 0) {
      await markNotifsRead().catch(() => {});
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
    }
  };

  return (
    <header className="sticky top-0 z-20 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-100 dark:border-gray-800 px-4 sm:px-6 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="lg:hidden p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
          <Menu size={20} className="text-gray-600 dark:text-gray-400" />
        </button>
        <h1 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">{title}</h1>
      </div>

      <div className="flex items-center gap-2">
        {/* Notifications */}
        <div className="relative">
          <button onClick={openNotif} className="relative p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <Bell size={20} className="text-gray-600 dark:text-gray-400" />
            {unread > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-full mt-2 w-80 card shadow-xl z-50 overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Notifications</h3>
              </div>
              <div className="max-h-64 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-sm text-gray-500 p-4 text-center">No notifications</p>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className={`px-4 py-3 border-b border-gray-50 dark:border-gray-800 ${!n.is_read ? 'bg-primary-50/50 dark:bg-primary-900/10' : ''}`}>
                      <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{n.title}</p>
                      {n.message && <p className="text-xs text-gray-500 mt-0.5">{n.message}</p>}
                      <p className="text-xs text-gray-400 mt-1">{formatRelative(n.created_at)}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Theme toggle */}
        <button onClick={toggle} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
          {theme === 'dark'
            ? <Sun size={20} className="text-yellow-400" />
            : <Moon size={20} className="text-gray-600" />}
        </button>

        {/* Avatar */}
        {user?.avatar ? (
          <img src={`/uploads/${user.avatar.split('uploads/')[1]}`} alt="avatar" className="w-8 h-8 rounded-full object-cover ring-2 ring-primary-100 dark:ring-primary-900" />
        ) : (
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
            {user?.name?.[0]?.toUpperCase()}
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
