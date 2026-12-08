import { motion } from 'framer-motion';
import { CheckCircle, XCircle } from 'lucide-react';

export default function SimulationResult({ result }) {
  const { success_rate, passed, failed, failed_tests } = result;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-5"
    >
      <h3 className="text-white text-sm font-medium mb-4">Simulation Results</h3>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex justify-between text-xs mb-1.5">
          <span className="text-white/40">Success Rate</span>
          <span className="font-mono text-teal">{success_rate}%</span>
        </div>
        <div className="h-2.5 bg-white/5 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{
              background: success_rate >= 80 ? '#10B981' : success_rate >= 50 ? '#F59E0B' : '#FF5C5C',
            }}
            initial={{ width: 0 }}
            animate={{ width: `${success_rate}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
        </div>
      </div>

      {/* Counts */}
      <div className="flex gap-4 mb-4">
        <div className="flex items-center gap-2 text-sm">
          <CheckCircle size={14} className="text-success" />
          <span className="text-white/60">Passed: <span className="font-mono text-success">{passed}</span></span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <XCircle size={14} className="text-danger" />
          <span className="text-white/60">Failed: <span className="font-mono text-danger">{failed}</span></span>
        </div>
      </div>

      {/* Failed Tests */}
      {failed_tests?.length > 0 && (
        <div>
          <p className="text-xs text-white/30 mb-2">Failed Tests:</p>
          <motion.div
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.06 } } }}
            className="space-y-1.5"
          >
            {failed_tests.map((t, i) => (
              <motion.div
                key={i}
                variants={{ hidden: { opacity: 0, x: -10 }, show: { opacity: 1, x: 0 } }}
                className="text-sm text-danger/70 pl-3 border-l-2 border-danger/30 font-mono text-xs"
              >
                {t}
              </motion.div>
            ))}
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
