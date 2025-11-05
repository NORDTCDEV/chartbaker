"use client"

const INTENT_CONFIGS = {
  business: {
    fontFamily: '"Inter", "Helvetica Neue", sans-serif',
    fontSize: 13,
    titleSize: 16,
    colors: {
      text: "#0f172a",
      textSubtle: "#64748b",
      background: "#ffffff",
      grid: "#e2e8f0",
      gray: "#cbd5e1",
      grayLight: "#f1f5f9",
      accent: "#1e40af",
    },
  },
  earnings: {
    fontFamily: '"Inter", "Helvetica Neue", sans-serif',
    fontSize: 12,
    titleSize: 15,
    colors: {
      text: "#064e3b",
      textSubtle: "#059669",
      background: "#ffffff",
      grid: "#d1fae5",
      gray: "#a7f3d0",
      grayLight: "#f0fdf4",
      accent: "#059669",
    },
  },
  comparison: {
    fontFamily: '"Inter", "Helvetica Neue", sans-serif',
    fontSize: 13,
    titleSize: 16,
    colors: {
      text: "#1e3a8a",
      textSubtle: "#1e40af",
      background: "#ffffff",
      grid: "#bfdbfe",
      gray: "#dbeafe",
      grayLight: "#f0f9ff",
      accent: "#2563eb",
    },
  },
  general: {
    fontFamily: '"Inter", "Helvetica Neue", sans-serif',
    fontSize: 13,
    titleSize: 15,
    colors: {
      text: "#7c2d12",
      textSubtle: "#b45309",
      background: "#ffffff",
      grid: "#fed7aa",
      gray: "#fcdab7",
      grayLight: "#fffbeb",
      accent: "#ea580c",
    },
  },
}

interface EnhancedChartsProps {
  data: {
    labels: string[]
    values: number[]
  }
  intent: "business" | "earnings" | "comparison" | "general"
  colors?: string[]
}

// Helper to identify top N items for accent highlighting
const getTopIndices = (values: number[], count = 2) => {
  return values
    .map((v, i) => ({ value: v, index: i }))
    .sort((a, b) => b.value - a.value)
    .slice(0, count)
    .map((item) => item.index)
}

// Custom Horizontal Bar Chart with gray + accent highlights
export function EnhancedBarChart({ data, intent }: EnhancedChartsProps) {
  const config = INTENT_CONFIGS[intent as keyof typeof INTENT_CONFIGS]
  const topIndices = getTopIndices(data.values)

  const maxValue = Math.max(...data.values)
  const chartHeight = Math.max(300, data.labels.length * 50)
  const barHeight = 32
  const padding = { top: 40, right: 30, bottom: 40, left: 180, between: 12 }

  return (
    <svg width="100%" height={chartHeight} viewBox={`0 0 800 ${chartHeight}`} style={{ maxWidth: "100%" }}>
      {/* Title */}
      <text
        x="400"
        y="25"
        fontSize={config.titleSize}
        fontWeight="bold"
        textAnchor="middle"
        fill={config.colors.text}
        fontFamily={config.fontFamily}
      >
        Sales by Category
      </text>

      {/* Grid lines and bars */}
      {data.labels.map((label, i) => {
        const isTop = topIndices.includes(i)
        const y = padding.top + i * (barHeight + padding.between)
        const barWidth = ((data.values[i] / maxValue) * (800 - padding.left - padding.right)) | 0
        const barColor = isTop ? config.colors.accent : config.colors.gray

        return (
          <g key={i}>
            {/* Grid line */}
            <line
              x1={padding.left}
              y1={y + barHeight / 2}
              x2="800"
              y2={y + barHeight / 2}
              stroke={config.colors.grid}
              strokeWidth="1"
              opacity="0.5"
            />

            {/* Label */}
            <text
              x={padding.left - 10}
              y={y + barHeight / 2 + 5}
              fontSize={config.fontSize}
              fontWeight={isTop ? "600" : "500"}
              textAnchor="end"
              fill={config.colors.text}
              fontFamily={config.fontFamily}
            >
              {label}
            </text>

            {/* Bar */}
            <rect
              x={padding.left}
              y={y}
              width={barWidth}
              height={barHeight}
              fill={barColor}
              rx="4"
              opacity={isTop ? 1 : 0.7}
            />

            {/* Value label */}
            <text
              x={padding.left + barWidth + 8}
              y={y + barHeight / 2 + 5}
              fontSize={config.fontSize - 1}
              fontWeight="600"
              fill={config.colors.text}
              fontFamily={config.fontFamily}
            >
              {data.values[i].toFixed(0)}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

// Custom Column Chart with gray + accent highlights
export function EnhancedColumnChart({ data, intent }: EnhancedChartsProps) {
  const config = INTENT_CONFIGS[intent as keyof typeof INTENT_CONFIGS]
  const topIndices = getTopIndices(data.values)

  const maxValue = Math.max(...data.values)
  const width = 800
  const height = 400
  const padding = { top: 60, bottom: 80, left: 50, right: 50 }
  const chartWidth = width - padding.left - padding.right
  const chartHeight = height - padding.top - padding.bottom
  const columnWidth = (chartWidth / data.labels.length) * 0.7

  return (
    <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} style={{ maxWidth: "100%" }}>
      {/* Title */}
      <text
        x={width / 2}
        y="30"
        fontSize={config.titleSize}
        fontWeight="bold"
        textAnchor="middle"
        fill={config.colors.text}
        fontFamily={config.fontFamily}
      >
        Performance by Quarter
      </text>

      {/* Grid lines */}
      {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => {
        const y = padding.top + chartHeight * (1 - pct)
        const value = (maxValue * pct).toFixed(0)
        return (
          <g key={i}>
            <line
              x1={padding.left}
              y1={y}
              x2={width - padding.right}
              y2={y}
              stroke={config.colors.grid}
              strokeWidth="1"
              opacity="0.5"
            />
            <text
              x={padding.left - 8}
              y={y + 4}
              fontSize={config.fontSize - 2}
              textAnchor="end"
              fill={config.colors.textSubtle}
              fontFamily={config.fontFamily}
            >
              {value}
            </text>
          </g>
        )
      })}

      {/* Columns */}
      {data.labels.map((label, i) => {
        const isTop = topIndices.includes(i)
        const x = padding.left + (i + 0.5) * (chartWidth / data.labels.length)
        const columnHeight = (data.values[i] / maxValue) * chartHeight
        const columnColor = isTop ? config.colors.accent : config.colors.gray

        return (
          <g key={i}>
            {/* Column */}
            <rect
              x={x - columnWidth / 2}
              y={padding.top + chartHeight - columnHeight}
              width={columnWidth}
              height={columnHeight}
              fill={columnColor}
              rx="4"
              opacity={isTop ? 1 : 0.7}
            />

            {/* Value label */}
            <text
              x={x}
              y={padding.top + chartHeight - columnHeight - 8}
              fontSize={config.fontSize - 1}
              fontWeight="600"
              textAnchor="middle"
              fill={config.colors.text}
              fontFamily={config.fontFamily}
            >
              {data.values[i].toFixed(0)}
            </text>

            {/* Category label */}
            <text
              x={x}
              y={height - 20}
              fontSize={config.fontSize - 1}
              fontWeight="500"
              textAnchor="middle"
              fill={config.colors.text}
              fontFamily={config.fontFamily}
            >
              {label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

// Custom Stacked Bar Chart
export function EnhancedStackedBarChart({ data, intent }: EnhancedChartsProps) {
  const config = INTENT_CONFIGS[intent as keyof typeof INTENT_CONFIGS]

  const chartHeight = Math.max(300, data.labels.length * 50)
  const barHeight = 32
  const padding = { top: 40, right: 30, bottom: 40, left: 180, between: 12 }
  const totalValue = data.values.reduce((a, b) => a + b, 0)

  return (
    <svg width="100%" height={chartHeight} viewBox={`0 0 800 ${chartHeight}`} style={{ maxWidth: "100%" }}>
      {/* Title */}
      <text
        x="400"
        y="25"
        fontSize={config.titleSize}
        fontWeight="bold"
        textAnchor="middle"
        fill={config.colors.text}
        fontFamily={config.fontFamily}
      >
        Composition Breakdown
      </text>

      {/* Stacked bars */}
      {data.labels.map((label, i) => {
        const y = padding.top + i * (barHeight + padding.between)
        const percentage = (data.values[i] / totalValue) * 100
        const barWidth = ((data.values[i] / totalValue) * (800 - padding.left - padding.right)) | 0

        return (
          <g key={i}>
            {/* Label */}
            <text
              x={padding.left - 10}
              y={y + barHeight / 2 + 5}
              fontSize={config.fontSize}
              fontWeight="600"
              textAnchor="end"
              fill={config.colors.text}
              fontFamily={config.fontFamily}
            >
              {label}
            </text>

            {/* Stacked bar */}
            <rect x={padding.left} y={y} width={barWidth} height={barHeight} fill={config.colors.accent} rx="4" />

            {/* Percentage label */}
            <text
              x={padding.left + barWidth / 2}
              y={y + barHeight / 2 + 5}
              fontSize={config.fontSize - 1}
              fontWeight="600"
              textAnchor="middle"
              fill="white"
              fontFamily={config.fontFamily}
            >
              {percentage.toFixed(0)}%
            </text>
          </g>
        )
      })}
    </svg>
  )
}

// Custom Line Chart
export function EnhancedLineGraph({ data, intent }: EnhancedChartsProps) {
  const config = INTENT_CONFIGS[intent as keyof typeof INTENT_CONFIGS]

  const width = 800
  const height = 400
  const padding = { top: 60, bottom: 80, left: 50, right: 50 }
  const chartWidth = width - padding.left - padding.right
  const chartHeight = height - padding.top - padding.bottom

  const maxValue = Math.max(...data.values)
  const points = data.values.map((v, i) => ({
    x: padding.left + (i / (data.labels.length - 1 || 1)) * chartWidth,
    y: padding.top + chartHeight - (v / maxValue) * chartHeight,
    value: v,
  }))

  return (
    <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} style={{ maxWidth: "100%" }}>
      {/* Title */}
      <text
        x={width / 2}
        y="30"
        fontSize={config.titleSize}
        fontWeight="bold"
        textAnchor="middle"
        fill={config.colors.text}
        fontFamily={config.fontFamily}
      >
        Trend Analysis
      </text>

      {/* Grid lines */}
      {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => {
        const y = padding.top + chartHeight * (1 - pct)
        const value = (maxValue * pct).toFixed(0)
        return (
          <g key={i}>
            <line
              x1={padding.left}
              y1={y}
              x2={width - padding.right}
              y2={y}
              stroke={config.colors.grid}
              strokeWidth="1"
              opacity="0.5"
            />
            <text
              x={padding.left - 8}
              y={y + 4}
              fontSize={config.fontSize - 2}
              textAnchor="end"
              fill={config.colors.textSubtle}
              fontFamily={config.fontFamily}
            >
              {value}
            </text>
          </g>
        )
      })}

      {/* Line */}
      <polyline
        points={points.map((p) => `${p.x},${p.y}`).join(" ")}
        fill="none"
        stroke={config.colors.accent}
        strokeWidth="2.5"
        vectorEffect="non-scaling-stroke"
      />

      {/* Points and labels */}
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="5" fill={config.colors.accent} />
          <circle cx={p.x} cy={p.y} r="8" fill="none" stroke={config.colors.accent} strokeWidth="2" opacity="0.3" />
          <text
            x={p.x}
            y={p.y - 15}
            fontSize={config.fontSize - 1}
            fontWeight="600"
            textAnchor="middle"
            fill={config.colors.text}
            fontFamily={config.fontFamily}
          >
            {p.value.toFixed(0)}
          </text>
          <text
            x={p.x}
            y={height - 20}
            fontSize={config.fontSize - 1}
            fontWeight="500"
            textAnchor="middle"
            fill={config.colors.text}
            fontFamily={config.fontFamily}
          >
            {data.labels[i]}
          </text>
        </g>
      ))}
    </svg>
  )
}

// Custom Stacked Chart as a proper stacked bar chart
export function EnhancedStackedChart({ data, intent }: EnhancedChartsProps) {
  return EnhancedStackedBarChart({ data, intent })
}

// Custom Stacked Column Chart as a proper stacked column chart
export function EnhancedStackedColumnChart({ data, intent }: EnhancedChartsProps) {
  const config = INTENT_CONFIGS[intent as keyof typeof INTENT_CONFIGS]

  const width = 800
  const height = 400
  const padding = { top: 60, bottom: 80, left: 50, right: 50 }
  const chartWidth = width - padding.left - padding.right
  const chartHeight = height - padding.top - padding.bottom

  const totalValue = data.values.reduce((a, b) => a + b, 0)
  const columnWidth = (chartWidth / data.labels.length) * 0.7

  return (
    <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} style={{ maxWidth: "100%" }}>
      {/* Title */}
      <text
        x={width / 2}
        y="30"
        fontSize={config.titleSize}
        fontWeight="bold"
        textAnchor="middle"
        fill={config.colors.text}
        fontFamily={config.fontFamily}
      >
        Composition by Category
      </text>

      {/* Grid lines */}
      {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => {
        const y = padding.top + chartHeight * (1 - pct)
        const value = ((totalValue / 100) * pct * 100).toFixed(0)
        return (
          <g key={i}>
            <line
              x1={padding.left}
              y1={y}
              x2={width - padding.right}
              y2={y}
              stroke={config.colors.grid}
              strokeWidth="1"
              opacity="0.5"
            />
            <text
              x={padding.left - 8}
              y={y + 4}
              fontSize={config.fontSize - 2}
              textAnchor="end"
              fill={config.colors.textSubtle}
              fontFamily={config.fontFamily}
            >
              {value}%
            </text>
          </g>
        )
      })}

      {/* Stacked columns */}
      {data.labels.map((label, i) => {
        const x = padding.left + (i + 0.5) * (chartWidth / data.labels.length)
        const percentage = (data.values[i] / totalValue) * 100
        const columnHeight = (data.values[i] / totalValue) * chartHeight

        return (
          <g key={i}>
            {/* Stacked column */}
            <rect
              x={x - columnWidth / 2}
              y={padding.top + chartHeight - columnHeight}
              width={columnWidth}
              height={columnHeight}
              fill={config.colors.accent}
              rx="4"
            />

            {/* Percentage label */}
            <text
              x={x}
              y={padding.top + chartHeight - columnHeight / 2}
              fontSize={config.fontSize - 1}
              fontWeight="600"
              textAnchor="middle"
              fill="white"
              fontFamily={config.fontFamily}
            >
              {percentage.toFixed(0)}%
            </text>

            {/* Category label */}
            <text
              x={x}
              y={height - 20}
              fontSize={config.fontSize - 1}
              fontWeight="500"
              textAnchor="middle"
              fill={config.colors.text}
              fontFamily={config.fontFamily}
            >
              {label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

// Custom Dot Plot as a proper dot plot chart
export function EnhancedDotPlot({ data, intent }: EnhancedChartsProps) {
  const config = INTENT_CONFIGS[intent as keyof typeof INTENT_CONFIGS]
  const topIndices = getTopIndices(data.values)

  const maxValue = Math.max(...data.values)
  const chartHeight = Math.max(300, data.labels.length * 50)
  const dotSize = 6
  const padding = { top: 40, right: 30, bottom: 40, left: 180, between: 12 }

  return (
    <svg width="100%" height={chartHeight} viewBox={`0 0 800 ${chartHeight}`} style={{ maxWidth: "100%" }}>
      {/* Title */}
      <text
        x="400"
        y="25"
        fontSize={config.titleSize}
        fontWeight="bold"
        textAnchor="middle"
        fill={config.colors.text}
        fontFamily={config.fontFamily}
      >
        Value Distribution
      </text>

      {/* Grid lines and dots */}
      {data.labels.map((label, i) => {
        const isTop = topIndices.includes(i)
        const y = padding.top + i * (dotSize * 3 + padding.between)
        const x = (padding.left + (data.values[i] / maxValue) * (800 - padding.left - padding.right)) | 0
        const dotColor = isTop ? config.colors.accent : config.colors.gray

        return (
          <g key={i}>
            {/* Label */}
            <text
              x={padding.left - 10}
              y={y + dotSize}
              fontSize={config.fontSize}
              fontWeight={isTop ? "600" : "500"}
              textAnchor="end"
              fill={config.colors.text}
              fontFamily={config.fontFamily}
            >
              {label}
            </text>

            {/* Dot */}
            <circle cx={x} cy={y} r={dotSize} fill={dotColor} opacity={isTop ? 1 : 0.7} />

            {/* Value label */}
            <text
              x={x}
              y={y - 12}
              fontSize={config.fontSize - 1}
              fontWeight="600"
              textAnchor="middle"
              fill={config.colors.text}
              fontFamily={config.fontFamily}
            >
              {data.values[i].toFixed(0)}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

// Custom Slope Graph as a proper slope graph
export function EnhancedSlopeGraph({ data, intent }: EnhancedChartsProps) {
  const config = INTENT_CONFIGS[intent as keyof typeof INTENT_CONFIGS]

  const width = 800
  const height = 400
  const padding = { top: 60, bottom: 80, left: 100, right: 100 }
  const chartWidth = width - padding.left - padding.right
  const chartHeight = height - padding.top - padding.bottom

  const maxValue = Math.max(...data.values)

  // For slope graph, we treat the data as pairs (before/after)
  // If only one value per label, we show it on both sides
  const pairs = data.labels.map((label, i) => ({
    label,
    start: data.values[i] || 0,
    end: data.values[(i + 1) % data.labels.length] || data.values[i] || 0,
  }))

  return (
    <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} style={{ maxWidth: "100%" }}>
      {/* Title */}
      <text
        x={width / 2}
        y="30"
        fontSize={config.titleSize}
        fontWeight="bold"
        textAnchor="middle"
        fill={config.colors.text}
        fontFamily={config.fontFamily}
      >
        Change Analysis
      </text>

      {/* Left and right axis labels */}
      <text
        x={padding.left / 2}
        y="50"
        fontSize={config.fontSize}
        fontWeight="600"
        textAnchor="middle"
        fill={config.colors.textSubtle}
        fontFamily={config.fontFamily}
      >
        Before
      </text>
      <text
        x={width - padding.right / 2}
        y="50"
        fontSize={config.fontSize}
        fontWeight="600"
        textAnchor="middle"
        fill={config.colors.textSubtle}
        fontFamily={config.fontFamily}
      >
        After
      </text>

      {/* Slope lines */}
      {pairs.map((pair, i) => {
        const y = padding.top + (i / Math.max(pairs.length - 1, 1)) * chartHeight
        const x1 = padding.left
        const x2 = width - padding.right
        const startY = padding.top + chartHeight - (pair.start / maxValue) * chartHeight
        const endY = padding.top + chartHeight - (pair.end / maxValue) * chartHeight

        return (
          <g key={i}>
            {/* Slope line */}
            <line x1={x1} y1={startY} x2={x2} y2={endY} stroke={config.colors.accent} strokeWidth="2" opacity="0.7" />

            {/* Start point */}
            <circle cx={x1} cy={startY} r="4" fill={config.colors.accent} />

            {/* End point */}
            <circle cx={x2} cy={endY} r="4" fill={config.colors.accent} />

            {/* Start value */}
            <text
              x={x1 - 10}
              y={startY + 4}
              fontSize={config.fontSize - 1}
              fontWeight="600"
              textAnchor="end"
              fill={config.colors.text}
              fontFamily={config.fontFamily}
            >
              {pair.start.toFixed(0)}
            </text>

            {/* End value */}
            <text
              x={x2 + 10}
              y={endY + 4}
              fontSize={config.fontSize - 1}
              fontWeight="600"
              textAnchor="start"
              fill={config.colors.text}
              fontFamily={config.fontFamily}
            >
              {pair.end.toFixed(0)}
            </text>

            {/* Label */}
            <text
              x={width / 2}
              y={Math.max(startY, endY) + 20}
              fontSize={config.fontSize - 2}
              fontWeight="500"
              textAnchor="middle"
              fill={config.colors.textSubtle}
              fontFamily={config.fontFamily}
            >
              {pair.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

// Custom Doughnut Chart as a simple doughnut visualization
export function EnhancedDoughnutChart({ data, intent }: EnhancedChartsProps) {
  const config = INTENT_CONFIGS[intent as keyof typeof INTENT_CONFIGS]
  const topIndices = getTopIndices(data.values)

  const width = 400
  const height = 400
  const centerX = width / 2
  const centerY = height / 2
  const outerRadius = 120
  const innerRadius = 60

  const totalValue = data.values.reduce((a, b) => a + b, 0)

  let currentAngle = -Math.PI / 2

  const slices = data.labels.map((label, i) => {
    const isTop = topIndices.includes(i)
    const sliceAngle = (data.values[i] / totalValue) * 2 * Math.PI
    const startAngle = currentAngle
    const endAngle = currentAngle + sliceAngle

    const start1 = {
      x: centerX + outerRadius * Math.cos(startAngle),
      y: centerY + outerRadius * Math.sin(startAngle),
    }
    const end1 = {
      x: centerX + outerRadius * Math.cos(endAngle),
      y: centerY + outerRadius * Math.sin(endAngle),
    }
    const start2 = {
      x: centerX + innerRadius * Math.cos(startAngle),
      y: centerY + innerRadius * Math.sin(startAngle),
    }
    const end2 = {
      x: centerX + innerRadius * Math.cos(endAngle),
      y: centerY + innerRadius * Math.sin(endAngle),
    }

    const largeArc = sliceAngle > Math.PI ? 1 : 0

    const path = `
      M ${start1.x} ${start1.y}
      A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${end1.x} ${end1.y}
      L ${end2.x} ${end2.y}
      A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${start2.x} ${start2.y}
      Z
    `

    const labelAngle = startAngle + sliceAngle / 2
    const labelRadius = (outerRadius + innerRadius) / 2
    const labelX = centerX + labelRadius * Math.cos(labelAngle)
    const labelY = centerY + labelRadius * Math.sin(labelAngle)

    currentAngle = endAngle

    return {
      path,
      label,
      value: data.values[i],
      percentage: ((data.values[i] / totalValue) * 100).toFixed(0),
      color: isTop ? config.colors.accent : config.colors.gray,
      labelX,
      labelY,
    }
  })

  return (
    <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} style={{ maxWidth: "100%" }}>
      {/* Doughnut slices */}
      {slices.map((slice, i) => (
        <g key={i}>
          <path d={slice.path} fill={slice.color} opacity={0.8} stroke="white" strokeWidth="2" />
          <text
            x={slice.labelX}
            y={slice.labelY}
            fontSize="12"
            fontWeight="600"
            textAnchor="middle"
            fill="white"
            fontFamily={config.fontFamily}
          >
            {slice.percentage}%
          </text>
        </g>
      ))}

      {/* Legend */}
      {slices.map((slice, i) => (
        <g key={`legend-${i}`}>
          <rect x="20" y={20 + i * 25} width="12" height="12" fill={slice.color} opacity={0.8} />
          <text
            x="40"
            y="28"
            fontSize="11"
            fill={config.colors.text}
            fontFamily={config.fontFamily}
            style={{ transform: `translateY(${i * 25}px)` }}
          >
            {slice.label}: {slice.value}
          </text>
        </g>
      ))}
    </svg>
  )
}
