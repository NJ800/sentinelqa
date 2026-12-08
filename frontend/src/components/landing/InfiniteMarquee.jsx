const items = [
  'Banking & Finance', 'E-commerce', 'SaaS Platforms',
  'Healthcare', 'FinTech', 'DevOps Teams',
  'Insurance', 'Logistics', 'EdTech', 'Cybersecurity',
];

export default function InfiniteMarquee() {
  const row = [...items, ...items];

  return (
    <div
      className="overflow-hidden group"
      onMouseEnter={(e) => e.currentTarget.style.setProperty('--play', 'paused')}
      onMouseLeave={(e) => e.currentTarget.style.setProperty('--play', 'running')}
    >
      <div
        className="flex gap-4 w-max"
        style={{
          animation: 'marquee 25s linear infinite',
          animationPlayState: 'var(--play, running)',
        }}
      >
        {row.map((item, i) => (
          <span
            key={i}
            className="inline-block px-5 py-2 rounded-full border border-border-subtle text-sm text-white/40 font-mono whitespace-nowrap hover:border-teal/30 hover:text-teal/60 transition-colors"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
