import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, PlayCircle, History, LogOut, Beaker, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import { authAPI } from '../services/api';

const Sidebar = () => {
  const navigate = useNavigate();
  const [role, setRole] = useState('user');

  useEffect(() => {
     const fetchRole = async () => {
          try {
              const res = await authAPI.me();
              if (res.data.role === 'admin') setRole('admin');
          } catch (e) {
              // Ignore failure
          }
     }
     fetchRole();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/app/dashboard' },
    { name: 'Run QA Agent', icon: PlayCircle, path: '/app/run' },
    { name: 'History', icon: History, path: '/app/history' },
  ];

  if (role === 'admin') {
      navItems.push({ name: 'Admin Panel', icon: ShieldCheck, path: '/app/admin' });
  }

  return (
    <div className="w-64 h-screen bg-panel border-r border-white/5 flex flex-col fixed left-0 top-0">
      <div className="h-20 flex items-center px-6 border-b border-white/5">
        <img src="/logo.png" alt="AgentQA Logo" className="w-[80px] object-contain drop-shadow-lg" />
      </div>
      
      <div className="flex-1 py-8 px-4 flex flex-col gap-2">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `relative flex items-center px-4 py-3 rounded-xl transition-all duration-300 ${
                isActive
                  ? 'text-white'
                  : 'text-gray-400 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
                <>
                   {isActive && (
                      <motion.div layoutId="sidebar-active" className="absolute inset-0 bg-primary/20 border border-primary/20 rounded-xl pointer-events-none" />
                   )}
                   <item.icon className={`w-5 h-5 mr-3 relative z-10 ${isActive ? 'text-primary' : ''}`} />
                   <span className="relative z-10 font-medium">{item.name}</span>
                </>
            )}
          </NavLink>
        ))}
      </div>

      <div className="p-4 border-t border-white/5">
        <button
          onClick={handleLogout}
          className="flex items-center w-full px-4 py-3 text-gray-400 hover:bg-red-500/10 hover:text-red-500 rounded-xl transition-all"
        >
          <LogOut className="w-5 h-5 mr-3" />
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
