import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle, Download, Play } from 'lucide-react';
import RiskGauge from '../charts/RiskGauge';
import TestCaseCard from './TestCaseCard';
import CopilotChat from './CopilotChat';
import SimulationResult from './SimulationResult';
import { simulate } from '../../api/qa';

function getRiskBadge(score) {
  if (score <= 30) return 'badge-green';
  if (score <= 70) return 'badge-amber';
  return 'badge-red';
}

function getRiskLevel(score) {
  if (score <= 30) return 'Low Risk';
  if (score <= 70) return 'Medium Risk';
  return 'High Risk';
}

export default function ResultsPanel({ results }) {
  const [filter, setFilter] = useState('All');
  const [simResult, setSimResult] = useState(null);
  const [simLoading, setSimLoading] = useState(false);
  const [showChat, setShowChat] = useState(false);

  const allTests = [
    ...(results.test_cases || []),
    ...(results.edge_cases || []),
    ...(results.negative_cases || []),
  ];

  const filteredTests = filter === 'All'
    ? allTests
    : allTests.filter((tc) => tc.category === filter);

  const filterTabs = ['All', 'Functional', 'Edge', 'Negative'];

  const handleSimulate = async () => {
    setSimLoading(true);
    try {
      const res = await simulate(allTests, results.risk_score);
      setSimResult(res.data);
    } catch (err) {
      console.error('Simulation failed', err);
    } finally {
      setSimLoading(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([JSON.stringify(results, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sentinel-report-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Risk Score Gauge */}
      <div className="card p-6 text-center">
        <RiskGauge score={results.risk_score || 0} />
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-4"
        >
          <span className={`badge ${getRiskBadge(results.risk_score)} text-sm`}>
            {getRiskLevel(results.risk_score)}
          </span>
        </motion.div>
        {(results.explanation || results.ai_explanation) && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="text-white/40 text-sm mt-3 max-w-md mx-auto leading-relaxed"
          >
            {results.explanation || results.ai_explanation}
          </motion.p>
        )}
      </div>

      {/* Impacted Modules */}
      {results.impacted_modules?.length > 0 && (
        <div className="card p-5">
          <h3 className="text-white text-sm font-medium mb-3">Impacted Modules</h3>
          <div className="flex flex-wrap gap-2">
            {results.impacted_modules.map((mod, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.08 }}
                className="badge badge-violet flex items-center gap-1"
              >
                <AlertTriangle size={10} />
                {mod}
              </motion.span>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      {results.recommendations?.length > 0 && (
        <div className="card p-5">
          <h3 className="text-white text-sm font-medium mb-3">Recommendations</h3>
          <motion.div
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.08 } } }}
            className="space-y-2"
          >
            {results.recommendations.map((rec, i) => (
              <motion.div
                key={i}
                variants={{
                  hidden: { opacity: 0, x: -10 },
                  show: { opacity: 1, x: 0 },
                }}
                className="flex items-start gap-2 text-sm text-white/60 pl-3 border-l-2 border-teal/30"
              >
                <CheckCircle size={14} className="text-teal mt-0.5 shrink-0" />
                <span>{rec}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      )}

      {/* Bug Predictions */}
      {results.bug_predictions?.length > 0 && (
        <div className="card p-5">
          <h3 className="text-white text-sm font-medium mb-3">Bug Predictions</h3>
          <div className="space-y-1.5">
            {results.bug_predictions.map((bug, i) => (
              <div key={i} className="flex items-start gap-2 text-sm text-warning/80 pl-3 border-l-2 border-warning/30">
                <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                <span>{bug}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Test Cases */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white text-sm font-medium">
            Test Cases ({allTests.length})
          </h3>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-1 mb-4 bg-white/[0.03] p-1 rounded-lg">
          {filterTabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`relative px-3 py-1.5 text-xs rounded-md transition-colors
                ${filter === tab ? 'text-white' : 'text-white/40 hover:text-white/60'}`}
            >
              {filter === tab && (
                <motion.div
                  layoutId="test-filter"
                  className="absolute inset-0 bg-teal/10 border border-teal/20 rounded-md"
                  transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                />
              )}
              <span className="relative z-10">{tab}</span>
            </button>
          ))}
        </div>

        {/* Test Case List */}
        <motion.div
          initial="hidden"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.07 } } }}
          className="space-y-3"
        >
          {filteredTests.map((tc, i) => (
            <TestCaseCard key={tc.test_id || i} testCase={tc} index={i} />
          ))}
        </motion.div>
      </div>

      {/* Simulate */}
      <div className="flex gap-3">
        <button
          onClick={handleSimulate}
          disabled={simLoading}
          className="glow-button flex items-center gap-2 flex-1 justify-center py-3"
          id="simulate-btn"
        >
          {simLoading ? (
            <div className="w-4 h-4 border-2 border-base border-t-transparent rounded-full animate-spin" />
          ) : (
            <Play size={16} />
          )}
          Simulate Test Execution
        </button>
        <button
          onClick={handleDownload}
          className="ghost-button flex items-center gap-2 px-5"
          id="download-report-btn"
        >
          <Download size={16} />
          Report
        </button>
      </div>

      {/* Simulation Result */}
      {simResult && <SimulationResult result={simResult} />}

      {/* Copilot Chat */}
      <div className="card">
        <button
          onClick={() => setShowChat(!showChat)}
          className="w-full px-5 py-4 text-sm text-white/60 hover:text-white/80 flex items-center justify-between"
        >
          <span>🤖 QA Copilot Chat</span>
          <span className="text-xs text-teal">{showChat ? 'Close' : 'Open'}</span>
        </button>
        {showChat && (
          <CopilotChat
            context={{
              risk_score: results.risk_score,
              test_cases: allTests.slice(0, 5),
              ai_explanation: results.explanation || results.ai_explanation,
            }}
          />
        )}
      </div>
    </div>
  );
}
