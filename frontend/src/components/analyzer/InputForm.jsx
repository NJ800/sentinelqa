import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Loader2, ChevronDown, ChevronUp, GitPullRequest } from 'lucide-react';
import { analyze } from '../../api/qa';
import { fetchPR } from '../../api/qa';
import { predictRisk } from '../../api/risk';
import TerminalProgress from './TerminalProgress';

export default function InputForm({ onResults, isAnalyzing, setIsAnalyzing }) {
  const prefill = useLocation().state || {};
  const [step, setStep] = useState(1);
  const [prUrl, setPrUrl] = useState(prefill.prUrl || '');
  const [fetchingPR, setFetchingPR] = useState(false);
  const [userStory, setUserStory] = useState(prefill.userStory || '');
  const [codeChanges, setCodeChanges] = useState(prefill.codeChanges || '');
  const [historical, setHistorical] = useState('');
  const [showHistorical, setShowHistorical] = useState(false);
  const [showRiskPanel, setShowRiskPanel] = useState(false);
  
  // ML Risk sliders
  const [filesChanged, setFilesChanged] = useState(5);
  const [linesChanged, setLinesChanged] = useState(100);
  const [complexity, setComplexity] = useState(1.0);
  const [pastBugs, setPastBugs] = useState(0);
  const [quickRisk, setQuickRisk] = useState(null);

  const handleFetchPR = async () => {
    if (!prUrl.trim()) return;
    setFetchingPR(true);
    try {
      const res = await fetchPR(prUrl);
      setUserStory(res.data.title || '');
      setCodeChanges(res.data.diff || '');
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to fetch PR');
    } finally {
      setFetchingPR(false);
    }
  };

  const handleQuickAssess = async () => {
    try {
      const res = await predictRisk({ files_changed: filesChanged, lines_changed: linesChanged, complexity, past_bugs: pastBugs });
      setQuickRisk(res.data);
    } catch (err) {
      console.error('Risk prediction failed', err);
    }
  };

  const handleAnalyze = async () => {
    if (!userStory.trim() && !codeChanges.trim()) return;
    setIsAnalyzing(true);
    setStep(2);
    
    try {
      const inputType = codeChanges.trim() ? 'pr' : 'story';
      const content = codeChanges.trim() || userStory.trim();
      const res = await analyze({
        input_type: inputType,
        content,
        historical_data: historical || null,
      });
      onResults(res.data);
      setStep(3);
    } catch (err) {
      alert(err.response?.data?.detail || 'Analysis failed');
      setStep(1);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Magnetic button effect
  const [magOffset, setMagOffset] = useState({ x: 0, y: 0 });
  const handleMagMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * 0.3;
    const y = (e.clientY - rect.top - rect.height / 2) * 0.3;
    setMagOffset({ x, y });
  };

  return (
    <div className="space-y-5">
      {/* Step Indicator */}
      <div className="flex items-center gap-3 mb-2">
        {['Input', 'Analyzing', 'Results'].map((label, i) => (
          <div key={i} className="flex items-center gap-2">
            <motion.div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-bold
                ${step > i + 1 ? 'bg-teal text-black' : step === i + 1 ? 'bg-teal/20 text-teal border border-teal' : 'bg-white/5 text-white/30'}`}
              layout
            >
              {i + 1}
            </motion.div>
            <span className={`text-xs ${step >= i + 1 ? 'text-white/60' : 'text-white/20'}`}>{label}</span>
            {i < 2 && <div className={`w-8 h-px ${step > i + 1 ? 'bg-teal/40' : 'bg-white/10'}`} />}
          </div>
        ))}
      </div>

      {/* PR Fetch */}
      <div className="card p-5">
        <label className="block text-sm text-white/50 mb-2">GitHub PR URL</label>
        <div className="flex gap-2">
          <input
            value={prUrl}
            onChange={(e) => setPrUrl(e.target.value)}
            placeholder="https://github.com/owner/repo/pull/123"
            id="pr-url-input"
          />
          <button
            onClick={handleFetchPR}
            disabled={fetchingPR}
            className="glow-button whitespace-nowrap flex items-center gap-2 px-4"
            id="fetch-pr-btn"
          >
            {fetchingPR ? <Loader2 size={14} className="animate-spin" /> : <GitPullRequest size={14} />}
            Fetch PR
          </button>
        </div>
      </div>

      {/* ML Risk Panel */}
      <div className="card">
        <button
          onClick={() => setShowRiskPanel(!showRiskPanel)}
          className="w-full flex items-center justify-between px-5 py-4 text-sm text-white/60 hover:text-white/80"
        >
          <span>ML Risk Pre-Assessment</span>
          {showRiskPanel ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        <AnimatePresence>
          {showRiskPanel && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="px-5 pb-5 space-y-4">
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
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* User Story */}
      <div className="card p-5">
        <label className="block text-sm text-white/50 mb-2">User Story</label>
        <textarea
          value={userStory}
          onChange={(e) => setUserStory(e.target.value)}
          placeholder="As a user, I want to... / Describe the feature being changed..."
          rows={4}
          className="resize-y font-mono text-sm"
          id="user-story-input"
        />
      </div>

      {/* Code Changes */}
      <div className="card p-5">
        <label className="block text-sm text-white/50 mb-2">Code Changes</label>
        <textarea
          value={codeChanges}
          onChange={(e) => setCodeChanges(e.target.value)}
          placeholder="Paste your git diff or code changes here..."
          rows={6}
          className="resize-y font-mono text-sm bg-[#0a0c10]"
          id="code-changes-input"
        />
      </div>

      {/* Historical Data (collapsible) */}
      <div className="card">
        <button
          onClick={() => setShowHistorical(!showHistorical)}
          className="w-full flex items-center justify-between px-5 py-4 text-sm text-white/60 hover:text-white/80"
        >
          <span>Historical Data (optional)</span>
          {showHistorical ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        <AnimatePresence>
          {showHistorical && (
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: 'auto' }}
              exit={{ height: 0 }}
              className="overflow-hidden"
            >
              <div className="px-5 pb-5">
                <textarea
                  value={historical}
                  onChange={(e) => setHistorical(e.target.value)}
                  placeholder="Any known past bugs, module history, or context..."
                  rows={3}
                  className="resize-y font-mono text-sm"
                  id="historical-data-input"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Terminal Progress */}
      {isAnalyzing && <TerminalProgress />}

      {/* Submit Button */}
      <motion.button
        onClick={handleAnalyze}
        disabled={isAnalyzing || (!userStory.trim() && !codeChanges.trim())}
        onMouseMove={handleMagMove}
        onMouseLeave={() => setMagOffset({ x: 0, y: 0 })}
        style={{ transform: `translate(${magOffset.x}px, ${magOffset.y}px)` }}
        className="glow-button w-full flex items-center justify-center gap-2 py-3.5 text-base"
        id="run-analysis-btn"
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
      >
        {isAnalyzing ? (
          <>
            <Sparkles size={18} className="animate-spin" />
            Analyzing...
          </>
        ) : (
          <>
            <Sparkles size={18} />
            Run AI Analysis
          </>
        )}
      </motion.button>
    </div>
  );
}
