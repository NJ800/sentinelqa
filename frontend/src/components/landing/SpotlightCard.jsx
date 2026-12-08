import { motion } from 'framer-motion';

export default function SpotlightCard({ card, index }) {
  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--x', (e.clientX - rect.left) + 'px');
    e.currentTarget.style.setProperty('--y', (e.clientY - rect.top) + 'px');
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ delay: index * 0.12, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="card spotlight-card p-6 hover:border-border-hover transition-colors duration-200 cursor-default"
    >
      <div
        className="w-10 h-10 rounded-lg flex items-center justify-center mb-4"
        style={{ backgroundColor: card.accent + '15' }}
      >
        <card.icon size={20} style={{ color: card.accent }} />
      </div>
      <h3 className="font-syne font-semibold text-white text-lg mb-2">{card.title}</h3>
      <p className="text-white/40 text-sm leading-relaxed">{card.body}</p>
    </motion.div>
  );
}
