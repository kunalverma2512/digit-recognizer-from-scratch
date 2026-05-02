const LAYERS = [
  { label: 'Input Layer', subtitle: '784 neurons', circles: 6, showDots: true, color: '#E8F0FE', stroke: '#1A73E8' },
  { label: 'Hidden Layer 1', subtitle: '128 neurons (ReLU)', circles: 5, showDots: false, color: '#E8F0FE', stroke: '#1A73E8' },
  { label: 'Hidden Layer 2', subtitle: '64 neurons (ReLU)', circles: 4, showDots: false, color: '#E8F0FE', stroke: '#1A73E8' },
  { label: 'Output Layer', subtitle: '10 neurons (Softmax)', circles: 10, showDots: false, labeled: true, color: '#F0FAF4', stroke: '#1E8E3E' },
]

const SVG_W = 780
const SVG_H = 280
const R = 14
const LAYER_COUNT = LAYERS.length
const COL_W = SVG_W / LAYER_COUNT

function getCircleCenters(layer, colIndex) {
  const { circles } = layer
  const cx = COL_W * colIndex + COL_W / 2
  const spacing = Math.min(32, (SVG_H - 100) / Math.max(circles - 1, 1))
  const totalH = spacing * (circles - 1)
  const startY = (SVG_H - 80) / 2 - totalH / 2 + 30
  return Array.from({ length: circles }, (_, i) => ({ cx, cy: startY + i * spacing }))
}

export default function NetworkVisualizer() {
  const layerCenters = LAYERS.map((layer, i) => getCircleCenters(layer, i))

  return (
    <div style={{
      background: '#FFFFFF',
      border: '1px solid #E8EAED',
      borderRadius: 12,
      overflow: 'hidden',
      width: '100%',
    }}>
      <svg
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        width="100%"
        height={SVG_H}
        style={{ display: 'block' }}
      >
        {/* Connection lines between layers */}
        {layerCenters.slice(0, -1).map((srcLayer, li) =>
          srcLayer.map((src, si) =>
            layerCenters[li + 1].map((dst, di) => (
              <line
                key={`line-${li}-${si}-${di}`}
                x1={src.cx + R}
                y1={src.cy}
                x2={dst.cx - R}
                y2={dst.cy}
                stroke="#E8EAED"
                strokeWidth={0.8}
              />
            ))
          )
        )}

        {/* Circles */}
        {LAYERS.map((layer, li) =>
          layerCenters[li].map((c, ci) => (
            <g key={`node-${li}-${ci}`}>
              <circle
                cx={c.cx}
                cy={c.cy}
                r={R}
                fill={layer.color}
                stroke={layer.stroke}
                strokeWidth={1.5}
              />
              {layer.labeled && (
                <text
                  x={c.cx}
                  y={c.cy + 1}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={9}
                  fill={layer.stroke}
                  fontWeight={500}
                  fontFamily="Inter, sans-serif"
                >
                  {ci}
                </text>
              )}
            </g>
          ))
        )}

        {/* "..." below input layer */}
        {LAYERS[0] && (
          <text
            x={COL_W / 2}
            y={layerCenters[0][layerCenters[0].length - 1].cy + R + 12}
            textAnchor="middle"
            fontSize={13}
            fill="#9AA0A6"
            fontFamily="Inter, sans-serif"
          >
            ···
          </text>
        )}

        {/* Column labels */}
        {LAYERS.map((layer, li) => {
          const cx = COL_W * li + COL_W / 2
          return (
            <g key={`label-${li}`}>
              <text
                x={cx}
                y={SVG_H - 30}
                textAnchor="middle"
                fontSize={12}
                fontWeight={500}
                fill="#202124"
                fontFamily="Inter, sans-serif"
              >
                {layer.label}
              </text>
              <text
                x={cx}
                y={SVG_H - 14}
                textAnchor="middle"
                fontSize={10}
                fill="#5F6368"
                fontFamily="Inter, sans-serif"
              >
                {layer.subtitle}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
