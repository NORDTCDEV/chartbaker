export type ChartType = "bar" | "column" | "stacked_bar" | "doughnut" | "line"

export interface ChartRecommendation {
  recommended: ChartType
  alternatives: ChartType[]
  reason: string
  principlesGood: string[]
  principlesAlt: Record<ChartType, string[]>
}

export function getRecommendedChartType(pattern?: string, intent?: string): ChartRecommendation {
  if (pattern === "multiple_pies") {
    return {
      recommended: "stacked_bar",
      alternatives: ["bar", "column"],
      reason:
        "Multiple pie charts are best compared as a stacked bar chart, enabling side-by-side comparison of proportions across categories.",
      principlesGood: [
        "Enables direct comparison across all categories simultaneously",
        "Eliminates the cognitive burden of switching between separate charts",
        "Shows relative proportions while allowing absolute value assessment",
        "Applies the 'small multiples' principle more efficiently",
      ],
      principlesAlt: {
        bar: [
          "Excellent for comparing individual values across categories",
          "Easier to read category names (horizontal labels)",
          "Better for precise value reading",
        ],
        column: [
          "Natural Western reading direction (left to right)",
          "Familiar format for business presentations",
          "Good for showing trends or rankings",
        ],
        stacked_bar: [],
        doughnut: [],
        line: [],
      },
    }
  }

  // Default recommendations based on intent
  const recommendations: Record<string, ChartRecommendation> = {
    business: {
      recommended: "column",
      alternatives: ["bar", "stacked_bar"],
      reason: "Column charts are the business standard for comparing values, with familiar vertical orientation.",
      principlesGood: [
        "Leverages cognitive preference for vertical axis as value scale",
        "Easy comparison of discrete categories",
        "Professional business presentation standard",
      ],
      principlesAlt: {
        bar: ["Better for long category names", "Easier precise value reading"],
        column: [],
        stacked_bar: ["Shows composition as well as totals", "Better for part-to-whole relationships"],
        doughnut: [],
        line: [],
      },
    },
    earnings: {
      recommended: "stacked_bar",
      alternatives: ["column", "bar"],
      reason: "Stacked bars show the composition of earnings by segment while displaying total revenue.",
      principlesGood: [
        "Displays both individual components and totals",
        "Makes segment contribution transparent",
        "Effective for financial reporting with multiple revenue streams",
      ],
      principlesAlt: {
        bar: ["Good for comparing total values across periods", "Easier to compare individual components"],
        column: ["Familiar format for financial charts", "Clear temporal progression"],
        stacked_bar: [],
        doughnut: [],
        line: [],
      },
    },
    comparison: {
      recommended: "bar",
      alternatives: ["column", "stacked_bar"],
      reason: "Horizontal bar charts are optimal for detailed comparison with readable labels.",
      principlesGood: [
        "Natural left-to-right reading for comparison",
        "Accommodates longer category names",
        "Reduces visual clutter from rotated labels",
      ],
      principlesAlt: {
        bar: [],
        column: ["Compact vertical space usage", "Familiar to most audiences"],
        stacked_bar: ["Shows composition within each category", "Useful for part-to-whole comparisons"],
        doughnut: [],
        line: [],
      },
    },
    general: {
      recommended: "column",
      alternatives: ["bar", "doughnut"],
      reason: "Column charts are universally understood and work well for general data comparison.",
      principlesGood: [
        "Simple and universally recognized",
        "Minimal cognitive load",
        "Appropriate for diverse audiences",
      ],
      principlesAlt: {
        bar: ["Better for longer labels", "Alternative reading direction"],
        column: [],
        doughnut: ["Shows parts of a whole relationship", "More visually interesting than pie"],
        stacked_bar: [],
        line: [],
      },
    },
  }

  return recommendations[intent || "general"] || recommendations.general
}
