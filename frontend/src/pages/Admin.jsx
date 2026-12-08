import { useEffect, useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Users, Shield, Activity, UserCheck } from 'lucide-react';
import { getUsers } from '../api/admin';
import CountUp from '../components/motion/CountUp';

export default function Admin() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    getUsers()
      .then((res) => setUsers(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalUsers = users.length;
  const adminCount = users.filter((u) => u.role === 'admin').length;
  const regularCount = totalUsers - adminCount;
  const totalRuns = users.reduce((sum, u) => sum + (u.total_runs || 0), 0);
  const maxRuns = Math.max(...users.map((u) => u.total_runs || 0), 1);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      <h1 className="font-syne font-bold text-2xl text-white mb-6">Admin Panel</h1>

      {/* Summary Cards */}
      <div ref={ref} className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Users', value: totalUsers, icon: Users, color: 'text-teal' },
          { label: 'Total Runs', value: totalRuns, icon: Activity, color: 'text-violet' },
          { label: 'Admins', value: adminCount, icon: Shield, color: 'text-warning' },
          { label: 'Regular Users', value: regularCount, icon: UserCheck, color: 'text-white/60' },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="card p-5"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-white/40 text-xs">{stat.label}</span>
              <stat.icon size={16} className={stat.color} />
            </div>
            <div className={`text-2xl font-mono font-bold ${stat.color}`}>
              <CountUp target={stat.value} inView={inView} />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Users Table */}
      <div className="card overflow-hidden">
        <div className="px-5 py-3 border-b border-border-subtle bg-white/[0.01]">
          <h3 className="text-white text-sm font-medium">All Users</h3>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-6 h-6 border-2 border-teal border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="grid grid-cols-12 gap-4 px-5 py-2.5 text-xs text-white/30 font-mono border-b border-border-subtle">
              <div className="col-span-3">Name</div>
              <div className="col-span-3">Email</div>
              <div className="col-span-2 text-center">Role</div>
              <div className="col-span-2 text-center">Total Runs</div>
              <div className="col-span-2 text-right">Activity</div>
            </div>

            {/* Rows */}
            <motion.div
              initial="hidden"
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.05 } } }}
            >
              {users.map((user, i) => (
                <motion.div
                  key={user.id || i}
                  variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
                  className="grid grid-cols-12 gap-4 px-5 py-3.5 items-center border-b border-border-subtle hover:bg-white/[0.02] transition-colors"
                >
                  <div className="col-span-3 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal/30 to-violet/30 flex items-center justify-center text-xs font-mono font-bold text-white">
                      {user.name?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <span className="text-sm text-white/70 truncate">{user.name || 'Unknown'}</span>
                  </div>
                  <div className="col-span-3 text-sm text-white/40 font-mono truncate">{user.email}</div>
                  <div className="col-span-2 text-center">
                    <span className={`badge ${user.role === 'admin' ? 'badge-violet' : 'badge-gray'}`}>
                      {user.role}
                    </span>
                  </div>
                  <div className="col-span-2 text-center text-sm text-white/50 font-mono">
                    {user.total_runs || 0}
                  </div>
                  <div className="col-span-2 flex items-center justify-end gap-2">
                    <div className="w-16 h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-teal/50 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${((user.total_runs || 0) / maxRuns) * 100}%` }}
                        transition={{ duration: 0.8, delay: i * 0.05 }}
                      />
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </>
        )}
      </div>
    </motion.div>
  );
}
