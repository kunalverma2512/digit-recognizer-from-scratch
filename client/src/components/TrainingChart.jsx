import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null
  return (
    <div style={{
      background: '#FFFFFF',
      border: '1px solid #E8EAED',
      borderRadius: 8,
      padding: '10px 14px',
      fontSize: 13,
      fontFamily: 'Inter, sans-serif',
      boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
    }}>
      <div style={{ color: '#5F6368', marginBottom: 6, fontWeight: 500 }}>Epoch {label}</div>
      {payload.map(p => (
        <div key={p.name} style={{ color: p.color, marginBottom: 2 }}>
          {p.name}: <strong>{typeof p.value === 'number' ? p.value.toFixed(4) : p.value}</strong>
        </div>
      ))}
    </div>
  )
}

export default function TrainingChart({ epochs }) {
  if (!epochs || epochs.length === 0) {
    return (
      <div style={{
        height: 300,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#9AA0A6',
        fontSize: 14,
      }}>
        Training data will appear here
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={epochs} margin={{ top: 8, right: 24, left: 0, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#F1F3F4" />
        <XAxis
          dataKey="epoch"
          label={{ value: 'Epoch', position: 'insideBottomRight', offset: -8, fontSize: 12, fill: '#9AA0A6' }}
          tick={{ fontSize: 12, fill: '#9AA0A6' }}
          axisLine={{ stroke: '#E8EAED' }}
          tickLine={false}
        />
        <YAxis
          yAxisId="loss"
          orientation="left"
          tick={{ fontSize: 12, fill: '#9AA0A6' }}
          axisLine={false}
          tickLine={false}
          width={48}
          tickFormatter={v => v.toFixed(2)}
        />
        <YAxis
          yAxisId="acc"
          orientation="right"
          domain={[0, 1]}
          tick={{ fontSize: 12, fill: '#9AA0A6' }}
          axisLine={false}
          tickLine={false}
          width={48}
          tickFormatter={v => `${(v * 100).toFixed(0)}%`}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          verticalAlign="top"
          align="right"
          wrapperStyle={{ fontSize: 13, paddingBottom: 12 }}
        />
        <Line
          yAxisId="loss"
          type="monotone"
          dataKey="loss"
          name="Loss"
          stroke="#D93025"
          strokeWidth={2}
          strokeDasharray="5 3"
          dot={false}
          isAnimationActive
        />
        <Line
          yAxisId="acc"
          type="monotone"
          dataKey="accuracy"
          name="Accuracy"
          stroke="#1E8E3E"
          strokeWidth={2}
          dot={false}
          isAnimationActive
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
