import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';

function priorityBadge(p) {
  if (p === 'High') return 'badge-red';
  if (p === 'Medium') return 'badge-amber';
  return 'badge-green';
}

function categoryBadge(c) {
  if (c === 'Functional') return 'badge-green';
  if (c === 'Edge') return 'badge-violet';
  return 'badge-amber';
}

export default function TestCaseCard({ testCase, index }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 16 },
        show: { opacity: 1, y: 0 },
      }}
      className="bg-white/[0.02] border border-border-subtle rounded-lg overflow-hidden hover:border-border-hover transition-colors"
    >
      {/* Header */}
      <div
        className="flex items-center gap-3 px-4 py-3 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <span className="font-mono text-xs text-teal/70 shrink-0">{testCase.test_id}</span>
        <span className={`badge ${categoryBadge(testCase.category)} text-[10px]`}>
          {testCase.category}
        </span>
        <span className={`badge ${priorityBadge(testCase.priority)} text-[10px]`}>
          {testCase.priority}
        </span>
        <span className="flex-1 text-sm text-white/60 truncate">{testCase.description}</span>
        {expanded ? <ChevronUp size={14} className="text-white/30" /> : <ChevronDown size={14} className="text-white/30" />}
      </div>

      {/* Expanded Content */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 pt-1 border-t border-border-subtle">
              {/* Steps */}
              {testCase.steps?.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs text-white/30 mb-1.5">Steps:</p>
                  <ol className="space-y-1 ml-4">
                    {testCase.steps.map((step, i) => (
                      <li key={i} className="text-sm text-white/50 list-decimal">
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Expected Result */}
              {testCase.expected_result && (
                <div>
                  <p className="text-xs text-white/30 mb-1">Expected Result:</p>
                  <p className="text-sm text-white/40 italic">{testCase.expected_result}</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
