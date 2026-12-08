import { motion } from 'framer-motion';

export default function RiskGauge({ score }) {
  const clampedScore = Math.min(100, Math.max(0, score));
  
  // SVG arc parameters
  const cx = 120, cy = 110, r = 90;
  const startAngle = Math.PI; // 180°
  const endAngle = 0;         // 0°
  const scoreAngle = startAngle - (startAngle - endAngle) * (clampedScore / 100);
  
  // Full arc path
  const arcPath = describeArc(cx, cy, r, startAngle, endAngle);
  const scorePath = describeArc(cx, cy, r, startAngle, scoreAngle);

  const color = clampedScore <= 30 ? '#10B981' : clampedScore <= 70 ? '#F59E0B' : '#FF5C5C';

  return (
    <div className="flex flex-col items-center">
      <svg width="240" height="140" viewBox="0 0 240 140">
        {/* Background arc */}
        <path d={arcPath} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="12" strokeLinecap="round" />
        
        {/* Score arc */}
        <motion.path
          d={scorePath}
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
        />

        {/* Glow */}
        <motion.path
          d={scorePath}
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          opacity="0.3"
          filter="blur(8px)"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
        />

        {/* Center text */}
        <motion.text
          x={cx}
          y={cy - 5}
          textAnchor="middle"
          fill="white"
          fontSize="42"
          fontFamily="JetBrains Mono, monospace"
          fontWeight="700"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          {clampedScore}
        </motion.text>
        <text
          x={cx}
          y={cy + 18}
          textAnchor="middle"
          fill="rgba(255,255,255,0.4)"
          fontSize="12"
          fontFamily="Inter, sans-serif"
        >
          Risk Score
        </text>
      </svg>
    </div>
  );
}

function describeArc(cx, cy, r, startAngle, endAngle) {
  const x1 = cx + r * Math.cos(startAngle);
  const y1 = cy - r * Math.sin(startAngle);
  const x2 = cx + r * Math.cos(endAngle);
  const y2 = cy - r * Math.sin(endAngle);
  const largeArc = Math.abs(startAngle - endAngle) > Math.PI ? 1 : 0;
  return `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`;
}
