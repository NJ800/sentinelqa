import { useState } from 'react';
import { motion } from 'framer-motion';
import { GitPullRequest, Loader2, FileCode, Plus, Minus, ArrowRight } from 'lucide-react';
import { fetchPR } from '../api/qa';
import { predictRisk } from '../api/risk';
import { useNavigate } from 'react-router-dom';

export default function PRInspector() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [prData, setPrData] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // ML Risk sliders
  const [filesChanged, setFilesChanged] = useState(5);
  const [linesChanged, setLinesChanged] = useState(100);
  const [complexity, setComplexity] = useState(1.0);
  const [pastBugs, setPastBugs] = useState(0);
  const [quickRisk, setQuickRisk] = useState(null);

  const handleFetch = async () => {
    if (!url.trim()) return;
    setLoading(true);
    setError('');
    setPrData(null);
    try {
      const res = await fetchPR(url);
      setPrData(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to fetch PR');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAssess = async () => {
    try {
      const res = await predictRisk({ files_changed: filesChanged, lines_changed: linesChanged, complexity, past_bugs: pastBugs });
      setQuickRisk(res.data);
    } catch {
      console.error('Risk prediction failed');
    }
  };

  const analyzePR = () => {
    // Hand the fetched PR to the analyzer so the user doesn't have to re-fetch it
    navigate('/analyze', { state: { prUrl: url, userStory: prData?.title || '', codeChanges: prData?.diff || '' } });
  };

  // Count diff stats
  const diffLines = prData?.diff?.split('\n') || [];
  const additions = diffLines.filter((l) => l.startsWith('+')).length;
  const deletions = diffLines.filter((l) => l.startsWith('-')).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      <h1 className="font-syne font-bold text-2xl text-white mb-6">PR Inspector</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left — PR Fetch + Diff */}
        <div className="space-y-5">
          <div className="card p-5">
            <label className="block text-sm text-white/50 mb-2">GitHub PR URL</label>
            <div className="flex gap-2">
              <input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://github.com/owner/repo/pull/123"
                id="pr-inspector-url"
              />
              <button
                onClick={handleFetch}
                disabled={loading}
                className="glow-button whitespace-nowrap flex items-center gap-2 px-4"
                id="pr-inspector-fetch-btn"
              >
                {loading ? <Loader2 size={14} className="animate-spin" /> : <GitPullRequest size={14} />}
                Fetch
              </button>
            </div>
            {error && <p className="text-danger text-sm mt-2">{error}</p>}
          </div>

          {prData && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              {/* PR Title */}
              <div className="card p-5">
                <h3 className="text-white font-medium mb-2">{prData.title?.split('\n')[0] || 'PR Details'}</h3>
                {prData.title?.includes('\n') && (
                  <p className="text-white/40 text-sm whitespace-pre-wrap">{prData.title.split('\n').slice(1).join('\n')}</p>
                )}
                <div className="flex gap-3 mt-3">
                  <span className="badge badge-green flex items-center gap-1">
                    <Plus size={10} /> {additions} added
                  </span>
                  <span className="badge badge-red flex items-center gap-1">
                    <Minus size={10} /> {deletions} removed
                  </span>
                  <span className="badge badge-gray flex items-center gap-1">
                    <FileCode size={10} /> {diffLines.length} lines
                  </span>
                </div>
              </div>

              {/* Diff View */}
              <div className="card p-0 overflow-hidden">
                <div className="px-4 py-2.5 border-b border-border-subtle bg-white/[0.02] text-xs text-white/40 font-mono">
                  diff view
                </div>
                <div className="max-h-[500px] overflow-auto">
                  <pre className="p-4 text-xs font-mono leading-5">
                    {diffLines.map((line, i) => {
                      let color = 'text-white/40';
                      if (line.startsWith('+')) color = 'text-success/80';
                      if (line.startsWith('-')) color = 'text-danger/70';
                      if (line.startsWith('@@')) color = 'text-violet/60';
                      if (line.startsWith('diff') || line.startsWith('index')) color = 'text-white/20';
                      return (
                        <div key={i} className={`${color} ${line.startsWith('+') ? 'bg-success/5' : line.startsWith('-') ? 'bg-danger/5' : ''}`}>
                          <span className="text-white/15 select-none w-8 inline-block text-right mr-4">{i + 1}</span>
                          {line}
                        </div>
                      );
                    })}
                  </pre>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Right — Analysis Panel */}
        <div className="space-y-5">
          <div className="card p-5">
            <h3 className="text-white text-sm font-medium mb-4">Quick ML Risk Assessment</h3>
            <div className="space-y-4">
              {[
                { label: 'Files Changed', value: filesChanged, set: setFilesChanged, min: 1, max: 50, step: 1 },
                { label: 'Lines Changed', value: linesChanged, set: setLinesChanged, min: 10, max: 5000, step: 10 },
                { label: 'Complexity', value: complexity, set: setComplexity, min: 0.1, max: 5.0, step: 0.1 },
                { label: 'Past Bugs', value: pastBugs, set: setPastBugs, min: 0, max: 20, step: 1 },
              ].map((s) => (
                <div key={s.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-white/40">{s.label}</span>
                    <span className="font-mono text-teal">{s.value}</span>
                  </div>
                  <input
                    type="range"
                    min={s.min}
                    max={s.max}
                    step={s.step}
                    value={s.value}
                    onChange={(e) => s.set(Number(e.target.value))}
                    className="w-full accent-teal h-1 bg-white/10 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-teal"
                  />
                </div>
              ))}
              <div className="flex items-center gap-3">
                <button onClick={handleQuickAssess} className="ghost-button text-xs px-4 py-2">
                  Quick Assess
                </button>
                {quickRisk && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className={`badge ${quickRisk.risk_score <= 30 ? 'badge-green' : quickRisk.risk_score <= 70 ? 'badge-amber' : 'badge-red'}`}
                  >
                    {quickRisk.risk_level} — {quickRisk.risk_score}
                  </motion.span>
                )}
              </div>
            </div>
          </div>

          {prData && (
            <button
              onClick={analyzePR}
              className="glow-button w-full flex items-center justify-center gap-2 py-3"
            >
              Analyze this PR <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
