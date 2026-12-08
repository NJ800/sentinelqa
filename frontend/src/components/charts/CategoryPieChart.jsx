import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const COLORS = ['#00D9A3', '#6C47FF', '#F59E0B'];

export default function CategoryPieChart({ data }) {
  // Aggregate all test categories
  let functional = 0, edge = 0, negative = 0;
  data.forEach((r) => {
    (r.test_cases || []).forEach((tc) => {
      const cat = tc.category?.toLowerCase();
      if (cat === 'functional') functional++;
      else if (cat === 'edge') edge++;
      else if (cat === 'negative') negative++;
      else functional++;
    });
    (r.edge_cases || []).forEach(() => edge++);
    (r.negative_cases || []).forEach(() => negative++);
  });

  const chartData = [
    { name: 'Functional', value: functional || 1 },
    { name: 'Edge', value: edge || 1 },
    { name: 'Negative', value: negative || 1 },
  ];

  return (
    <ResponsiveContainer width="100%" height={200}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={50}
          outerRadius={80}
          paddingAngle={4}
          dataKey="value"
        >
          {chartData.map((_, i) => (
            <Cell key={i} fill={COLORS[i]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{ background: '#0E1117', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#fff', fontSize: 12 }}
        />
        <Legend
          formatter={(value) => <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12 }}>{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
