import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Zap, Clock, GitPullRequest, Shield, LogOut
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { path: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { path: '/analyze', label: 'Analyze', icon: Zap },
  { path: '/history', label: 'History', icon: Clock },
  { path: '/pr-inspector', label: 'PR Inspector', icon: GitPullRequest },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const allItems = user?.role === 'admin'
    ? [...navItems, { path: '/admin', label: 'Admin', icon: Shield }]
    : navItems;

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  return (
    <aside className="fixed left-0 top-0 h-screen w-[240px] bg-surface border-r border-border-subtle flex flex-col z-50">
      {/* Logo */}
      <div className="px-5 py-5 flex items-center gap-3">
        <img src="/logo.png" alt="SentinelQA" className="w-8 h-8 object-contain" />
        <h1 className="font-syne font-bold text-lg tracking-tight text-white">
          Sentinel<span className="text-teal">QA</span>
        </h1>
      </div>

      {/* User info */}
      <div className="px-6 pb-5 flex items-center gap-3 border-b border-border-subtle">
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-teal to-violet flex items-center justify-center text-xs font-mono font-bold text-white">
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-white truncate">{user?.name || 'User'}</p>
          <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${user?.role === 'admin' ? 'bg-violet-dim text-violet' : 'bg-white/5 text-white/50'}`}>
            {user?.role || 'user'}
          </span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {allItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <NavLink key={item.path} to={item.path} className="block">
              <div className={`relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors duration-150
                ${isActive ? 'text-teal bg-teal/5' : 'text-white/50 hover:text-white/80 hover:bg-white/[0.03]'}`}>
                {isActive && (
                  <motion.div
                    layoutId="nav-active"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-teal rounded-full"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
                <item.icon size={18} />
                <span className="font-medium">{item.label}</span>
              </div>
            </NavLink>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="px-3 pb-6">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-sm text-white/40 hover:text-red-400 hover:bg-red-500/5 transition-colors"
        >
          <LogOut size={18} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
}
