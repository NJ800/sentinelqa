import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

export default function RiskTrendChart({ data }) {
  const chartData = data.map((r) => ({
    name: r.timestamp
      ? new Date(r.timestamp).toLocaleDateString('en', { month: 'short', day: 'numeric' })
      : '',
    risk: r.risk_score || 0,
  }));

  if (chartData.length === 0) {
    return <div className="h-[200px] flex items-center justify-center text-white/20 text-sm">No data yet</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={chartData}>
        <defs>
          <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00D9A3" stopOpacity={0.3} />
            <stop offset="100%" stopColor="#00D9A3" stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis domain={[0, 100]} tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{ background: '#0E1117', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#fff', fontSize: 12 }}
        />
        <ReferenceLine y={70} stroke="rgba(255,92,92,0.3)" strokeDasharray="4 4" />
        <ReferenceLine y={30} stroke="rgba(16,185,129,0.3)" strokeDasharray="4 4" />
        <Area type="monotone" dataKey="risk" stroke="#00D9A3" fill="url(#riskGrad)" strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
