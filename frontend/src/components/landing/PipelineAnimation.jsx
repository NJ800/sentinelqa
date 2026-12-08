import { motion } from 'framer-motion';

const nodes = [
  { x: 60, y: 120, label: 'GitHub PR', desc: 'Code diff extracted from pull request' },
  { x: 220, y: 120, label: 'AI Agent', desc: 'LLM analyzes code for test generation' },
  { x: 380, y: 120, label: 'Risk Score', desc: 'ML model predicts regression risk' },
  { x: 540, y: 120, label: 'Test Cases', desc: 'Functional, Edge & Negative tests' },
  { x: 700, y: 120, label: 'CI/CD ✓', desc: 'Tests ready for pipeline integration' },
];

export default function PipelineAnimation() {
  return (
    <div className="relative w-full">
      <svg viewBox="0 0 760 240" className="w-full" fill="none">
        {/* Connection lines */}
        {nodes.slice(0, -1).map((node, i) => (
          <motion.line
            key={i}
            x1={node.x + 50}
            y1={node.y}
            x2={nodes[i + 1].x - 10}
            y2={nodes[i + 1].y}
            stroke="#00D9A3"
            strokeWidth="2"
            strokeDasharray="6 4"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 0.6 }}
            transition={{ delay: 0.8 + i * 0.3, duration: 1.2, ease: 'easeOut' }}
          />
        ))}

        {/* Nodes */}
        {nodes.map((node, i) => (
          <g key={i}>
            <motion.rect
              x={node.x - 40}
              y={node.y - 22}
              width={90}
              height={44}
              rx={8}
              fill="#0E1117"
              stroke="#00D9A3"
              strokeWidth="1.5"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.3 + i * 0.2, duration: 0.5 }}
            />
            <motion.rect
              x={node.x - 40}
              y={node.y - 22}
              width={90}
              height={44}
              rx={8}
              fill="transparent"
              stroke="#00D9A3"
              strokeWidth="1.5"
              animate={{ scale: [1, 1.04, 1] }}
              transition={{ delay: 1.5 + i * 0.3, duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            />
            <text
              x={node.x + 5}
              y={node.y + 5}
              textAnchor="middle"
              fill="white"
              fontSize="11"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="500"
            >
              {node.label}
            </text>
          </g>
        ))}

        {/* Data flow dots */}
        {nodes.slice(0, -1).map((node, i) => (
          <motion.circle
            key={`dot-${i}`}
            r={3}
            fill="#00D9A3"
            initial={{ cx: node.x + 50, cy: node.y, opacity: 0 }}
            animate={{
              cx: [node.x + 50, nodes[i + 1].x - 10],
              cy: node.y,
              opacity: [0, 1, 1, 0],
            }}
            transition={{
              delay: 2 + i * 0.5,
              duration: 1.5,
              repeat: Infinity,
              repeatDelay: 3,
              ease: 'easeInOut',
            }}
          />
        ))}
      </svg>
    </div>
  );
}
