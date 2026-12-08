import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Download, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';
import { getHistory, downloadReport } from '../api/qa';
import { Link } from 'react-router-dom';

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
  return d.toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function History() {
  const [runs, setRuns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    getHistory()
      .then((res) => setRuns(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleDownload = async (run) => {
    try {
      const blob = new Blob([JSON.stringify(run, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sentinel-report-${run.id || Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      console.error('Download failed');
    }
  };

  const getAllTestCount = (run) => {
    return (run.test_cases?.length || 0) + (run.edge_cases?.length || 0) + (run.negative_cases?.length || 0);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      <h1 className="font-syne font-bold text-2xl text-white mb-6">Test Run History</h1>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-teal border-t-transparent rounded-full animate-spin" />
        </div>
      ) : runs.length === 0 ? (
        <div className="card p-12 text-center">
          <Clock size={48} className="text-white/10 mx-auto mb-4" />
          <h3 className="text-white/40 text-lg mb-2">No test runs yet</h3>
          <p className="text-white/20 text-sm mb-6">Start analyzing to see your history here.</p>
          <Link to="/analyze" className="glow-button inline-flex items-center gap-2 px-6 py-2.5">
            Start Analyzing
          </Link>
        </div>
      ) : (
        <div className="card overflow-hidden">
          {/* Table Header */}
          <div className="grid grid-cols-12 gap-4 px-5 py-3 text-xs text-white/30 font-mono border-b border-border-subtle bg-white/[0.01]">
            <div className="col-span-3">Timestamp</div>
            <div className="col-span-4">User Story</div>
            <div className="col-span-2 text-center">Risk Score</div>
            <div className="col-span-1 text-center">Tests</div>
            <div className="col-span-2 text-right">Actions</div>
          </div>

          {/* Rows */}
          <motion.div
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.04 } } }}
          >
            {runs.map((run, i) => (
              <motion.div
                key={run.id || i}
                variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
              >
                <div
                  className="grid grid-cols-12 gap-4 px-5 py-3.5 items-center border-b border-border-subtle hover:bg-white/[0.02] transition-colors cursor-pointer"
                  onClick={() => setExpandedId(expandedId === run.id ? null : run.id)}
                >
                  <div className="col-span-3 text-sm text-white/50 font-mono">
                    {run.timestamp ? timeAgo(run.timestamp) : '—'}
                  </div>
                  <div className="col-span-4 text-sm text-white/60 truncate">
                    {(run.user_story || run.code_changes || 'Test run').slice(0, 60)}
                  </div>
                  <div className="col-span-2 text-center">
                    <span className={`badge ${getRiskBadge(run.risk_score)} font-mono`}>
                      {run.risk_score}
                    </span>
                  </div>
                  <div className="col-span-1 text-center text-sm text-white/40 font-mono">
                    {getAllTestCount(run)}
                  </div>
                  <div className="col-span-2 flex items-center justify-end gap-2">
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDownload(run); }}
                      className="p-1.5 rounded hover:bg-white/5 text-white/30 hover:text-teal transition-colors"
                      title="Download"
                    >
                      <Download size={14} />
                    </button>
                    {expandedId === run.id ? <ChevronUp size={14} className="text-white/30" /> : <ChevronDown size={14} className="text-white/30" />}
                  </div>
                </div>

                {/* Expanded Detail */}
                <AnimatePresence>
                  {expandedId === run.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden border-b border-border-subtle bg-white/[0.01]"
                    >
                      <div className="px-5 py-4 space-y-3">
                        {run.recommendations?.length > 0 && (
                          <div>
                            <p className="text-xs text-white/30 mb-1">Recommendations:</p>
                            <ul className="space-y-1">
                              {run.recommendations.map((r, j) => (
                                <li key={j} className="text-sm text-white/50 pl-3 border-l-2 border-teal/20">{r}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {run.ai_explanation && (
                          <div>
                            <p className="text-xs text-white/30 mb-1">AI Explanation:</p>
                            <p className="text-sm text-white/40 italic">{run.ai_explanation}</p>
                          </div>
                        )}
                        {run.test_cases?.length > 0 && (
                          <div>
                            <p className="text-xs text-white/30 mb-1">Test Cases ({run.test_cases.length}):</p>
                            <div className="space-y-1">
                              {run.test_cases.slice(0, 3).map((tc, j) => (
                                <div key={j} className="text-xs text-white/40 font-mono pl-3 border-l border-violet/20">
                                  {tc.test_id} — {tc.description?.slice(0, 80)}
                                </div>
                              ))}
                              {run.test_cases.length > 3 && (
                                <p className="text-xs text-white/20 pl-3">+{run.test_cases.length - 3} more...</p>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
