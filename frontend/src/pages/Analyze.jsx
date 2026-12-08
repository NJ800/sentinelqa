import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import InputForm from '../components/analyzer/InputForm';
import ResultsPanel from '../components/analyzer/ResultsPanel';

export default function Analyze() {
  const [results, setResults] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      <h1 className="font-syne font-bold text-2xl text-white mb-6">QA Analyzer</h1>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Left — Input */}
        <InputForm
          onResults={setResults}
          isAnalyzing={isAnalyzing}
          setIsAnalyzing={setIsAnalyzing}
        />

        {/* Right — Results */}
        <AnimatePresence>
          {results && (
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              transition={{ type: 'spring', stiffness: 200, damping: 25 }}
            >
              <ResultsPanel results={results} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
