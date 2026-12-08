import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Target, Sparkles, ShieldAlert, RefreshCw, ArrowRight } from 'lucide-react';
import PipelineAnimation from '../components/landing/PipelineAnimation';
import SpotlightCard from '../components/landing/SpotlightCard';
import InfiniteMarquee from '../components/landing/InfiniteMarquee';
import CountUp from '../components/motion/CountUp';

const headlineWords = ['Intelligent', 'Testing.', 'Zero', 'Blind', 'Spots.'];

const cards = [
  {
    icon: Target,
    title: 'Context-Aware Testing',
    body: 'Generates tests from your actual code diff, not predefined static suites.',
    accent: '#00D9A3',
  },
  {
    icon: Sparkles,
    title: 'LLM-Powered Analysis',
    body: 'GPT-4o converts user stories into Functional, Edge, and Negative test cases.',
    accent: '#6C47FF',
  },
  {
    icon: ShieldAlert,
    title: 'Risk Intelligence',
    body: 'ML model (XGBoost) predicts regression risk from files_changed, complexity, past_bugs.',
    accent: '#F59E0B',
  },
  {
    icon: RefreshCw,
    title: 'Self-Learning System',
    body: 'Learns from past high-risk runs. Modules that failed before trigger elevated risk scores.',
    accent: '#10B981',
  },
];

const stats = [
  { value: 55, suffix: '%', label: 'QA Effort Reduced' },
  { value: 75, suffix: '%', label: 'Fewer Production Bugs' },
  { value: 3, suffix: '×', label: 'Faster Releases' },
];

export default function Landing() {
  const statsRef = useRef(null);
  const statsInView = useInView(statsRef, { once: true, margin: '-80px' });

  return (
    <div className="min-h-screen bg-base overflow-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-6 md:px-16 lg:px-24 py-4 flex items-center justify-between bg-base/80 backdrop-blur-md border-b border-border-subtle">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="SentinelQA" className="w-8 h-8 object-contain" />
          <span className="font-syne font-bold text-xl text-white">Sentinel<span className="text-teal">QA</span></span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="ghost-button text-sm px-5 py-2">Sign In</Link>
          <Link to="/signup" className="glow-button text-sm px-5 py-2">Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center px-6 md:px-16 lg:px-24 pt-20">
        {/* Gradient orbs */}
        <div className="absolute top-20 left-[-200px] w-[500px] h-[500px] bg-teal/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-20 right-[-200px] w-[500px] h-[500px] bg-violet/5 rounded-full blur-[120px] pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center w-full max-w-7xl mx-auto">
          {/* Left — Text */}
          <div>
            <h1 className="font-syne font-extrabold text-5xl md:text-6xl lg:text-7xl leading-[1.05] mb-6">
              {headlineWords.map((word, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.12, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
                  className={`inline-block mr-3 ${i >= 3 ? 'text-teal' : 'text-white'}`}
                >
                  {word}
                </motion.span>
              ))}
            </h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 0.5 }}
              className="text-white/50 text-lg md:text-xl max-w-lg mb-10 leading-relaxed"
            >
              An AI agent that reads your code, understands your intent, and generates tests smarter than your team wrote manually.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1, duration: 0.4 }}
              className="flex gap-4 flex-wrap"
            >
              <Link to="/signup" className="glow-button flex items-center gap-2 text-base px-8 py-3.5">
                Start Analyzing <ArrowRight size={18} />
              </Link>
              <Link to="/analyze" className="ghost-button text-base px-8 py-3.5">
                View Demo
              </Link>
            </motion.div>
          </div>

          {/* Right — Pipeline Animation */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.8, ease: 'easeOut' }}
          >
            <PipelineAnimation />
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section ref={statsRef} className="py-20 px-6 md:px-16 lg:px-24">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          {stats.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ delay: i * 0.12, duration: 0.5 }}
              className="text-center"
            >
              <div className="font-mono text-5xl md:text-6xl font-bold text-teal mb-2">
                <CountUp target={s.value} inView={statsInView} />
                {s.suffix}
              </div>
              <p className="text-white/40 text-sm">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Innovation Cards */}
      <section className="py-20 px-6 md:px-16 lg:px-24">
        <div className="max-w-6xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-syne font-bold text-3xl md:text-4xl text-white text-center mb-4"
          >
            Why Teams Choose SentinelQA
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-white/40 text-center mb-14 max-w-xl mx-auto"
          >
            Four pillars of intelligence powering your release pipeline.
          </motion.p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {cards.map((card, i) => (
              <SpotlightCard key={i} card={card} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Enterprise Marquee */}
      <section className="py-16 border-t border-b border-border-subtle">
        <InfiniteMarquee />
      </section>

      {/* Footer */}
      <footer className="py-10 text-center text-white/20 text-sm">
        <p>© {new Date().getFullYear()} SentinelQA — AI-Powered Release Testing Intelligence</p>
      </footer>
    </div>
  );
}
