import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Menu, Bell, Sun, Moon, LogOut } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { logout } from '../store/slices/authSlice';
import { fetchNotifications, addNotification } from '../store/slices/notificationSlice';
import { initSocket } from '../services/socket';
import { ROLES } from '../utils/roles';

export default function Navbar({ onMenuClick }) {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const { unreadCount } = useSelector((s) => s.notifications);
  const { darkMode, toggleTheme } = useTheme();

  useEffect(() => {
    if (user?._id) {
      dispatch(fetchNotifications());
      const socket = initSocket(user._id);
      if (!socket) return undefined;
      socket.on('notification', (n) => dispatch(addNotification(n)));
      return () => socket.off('notification');
    }
  }, [user?._id, dispatch]);

  return (
    <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md flex items-center justify-between px-4 lg:px-6">
      <button onClick={onMenuClick} className="lg:hidden p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
        <Menu size={22} />
      </button>
      <div className="hidden lg:block">
        <p className="text-sm text-slate-500">Welcome back,</p>
        <p className="font-semibold text-slate-800 dark:text-white">{user?.name}</p>
      </div>
      <div className="flex items-center gap-2 ml-auto">
        <button onClick={toggleTheme} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
          {darkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <button className="relative p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
          <Bell size={20} />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
        <div className="hidden sm:flex items-center gap-3 pl-3 border-l border-slate-200 dark:border-slate-700">
          <div className="text-right">
            <p className="text-sm font-medium text-slate-800 dark:text-white">{user?.name}</p>
            <p className="text-xs text-slate-500">{ROLES[user?.role]}</p>
          </div>
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-cyan-500 flex items-center justify-center text-white font-bold">
            {user?.name?.[0]}
          </div>
        </div>
        <button onClick={() => dispatch(logout())} className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 rounded-lg" title="Logout">
          <LogOut size={20} />
        </button>
      </div>
    </header>
  );
}
