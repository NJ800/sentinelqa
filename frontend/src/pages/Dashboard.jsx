import { useEffect, useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Activity, TrendingUp, Clock } from 'lucide-react';
import { getHistory } from '../api/qa';
import CountUp from '../components/motion/CountUp';
import RiskTrendChart from '../components/charts/RiskTrendChart';
import CategoryPieChart from '../components/charts/CategoryPieChart';

function getRiskColor(score) {
  if (score <= 30) return 'text-success';
  if (score <= 70) return 'text-warning';
  return 'text-danger';
}

function getRiskBadge(score) {
  if (score <= 30) return 'badge-green';
  if (score <= 70) return 'badge-amber';
  return 'badge-red';
}

function timeAgo(ts) {
  const d = new Date(ts);
  const s = Math.floor((Date.now() - d.getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

export default function Dashboard() {
  const [runs, setRuns] = useState([]);
  const [loading, setLoading] = useState(true);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    getHistory()
      .then((res) => setRuns(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalRuns = runs.length;
  const avgRisk = totalRuns
    ? Math.round(runs.reduce((sum, r) => sum + (r.risk_score || 0), 0) / totalRuns)
    : 0;
  const lastRunTime = runs[0]?.timestamp ? timeAgo(runs[0].timestamp) : 'N/A';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      <h1 className="font-syne font-bold text-2xl text-white mb-6">Dashboard Overview</h1>

      {/* Stat Cards */}
      <div ref={ref} className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        {[
          { label: 'Total Runs', value: totalRuns, icon: Activity, color: 'text-teal' },
          { label: 'Average Risk Score', value: avgRisk, icon: TrendingUp, color: getRiskColor(avgRisk) },
          { label: 'Last Run', value: null, icon: Clock, color: 'text-white/60' },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="card p-6"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-white/40 text-sm">{stat.label}</span>
              <stat.icon size={18} className={stat.color} />
            </div>
            <div className={`text-3xl font-mono font-bold ${stat.color}`}>
              {stat.value !== null ? (
                <CountUp target={stat.value} inView={inView} />
              ) : (
                <span className="text-xl">{lastRunTime}</span>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-8">
        <div className="card p-6">
          <h3 className="text-white text-sm font-medium mb-4">Risk Score Trend</h3>
          <RiskTrendChart data={runs.slice(0, 10).reverse()} />
        </div>
        <div className="card p-6">
          <h3 className="text-white text-sm font-medium mb-4">Test Category Distribution</h3>
          <CategoryPieChart data={runs} />
        </div>
      </div>

      {/* Recent Runs */}
      <div className="card p-6">
        <h3 className="text-white text-sm font-medium mb-4">Recent Runs</h3>
        {loading ? (
          <div className="flex justify-center py-10">
            <div className="w-6 h-6 border-2 border-teal border-t-transparent rounded-full animate-spin" />
          </div>
        ) : runs.length === 0 ? (
          <p className="text-white/30 text-center py-8">No test runs yet. Start analyzing!</p>
        ) : (
          <motion.div
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.06 } } }}
            className="space-y-2"
          >
            {runs.slice(0, 5).map((run, i) => (
              <motion.div
                key={run.id || i}
                variants={{
                  hidden: { opacity: 0, x: -20 },
                  show: { opacity: 1, x: 0 },
                }}
                className="flex items-center gap-4 px-4 py-3 rounded-lg bg-white/[0.02] hover:bg-white/[0.04] transition-colors"
              >
                <span className={`badge ${getRiskBadge(run.risk_score)} font-mono`}>
                  {run.risk_score}
                </span>
                <span className="flex-1 text-sm text-white/60 truncate">
                  {(run.user_story || run.code_changes || 'Test run').slice(0, 60)}
                </span>
                <span className="text-xs text-white/30 font-mono whitespace-nowrap">
                  {run.timestamp ? timeAgo(run.timestamp) : '—'}
                </span>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
