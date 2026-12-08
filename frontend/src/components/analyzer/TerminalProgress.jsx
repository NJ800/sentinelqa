import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const lines = [
  '> Parsing user story...',
  '> Analyzing code diff...',
  '> Querying self-learning context...',
  '> Evaluating risk heuristics...',
  '> Generating test matrix...',
  '> Finalizing results...',
];

export default function TerminalProgress() {
  const [visible, setVisible] = useState([]);

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      if (i < lines.length) {
        setVisible((prev) => [...prev, lines[i]]);
        i++;
      } else {
        clearInterval(interval);
      }
    }, 600);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="card p-4 bg-[#080A0F] border border-border-subtle">
      <div className="font-mono text-xs space-y-1">
        <AnimatePresence>
          {visible.map((line, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-teal/80"
            >
              {line}
            </motion.div>
          ))}
        </AnimatePresence>
        <motion.span
          animate={{ opacity: [1, 0, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
          className="text-teal"
        >
          █
        </motion.span>
      </div>
    </div>
  );
}
