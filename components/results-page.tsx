"use client"

import { useState, useRef } from "react"
import { ThumbsUp, ThumbsDown, Download, Twitter, Linkedin, Facebook } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import html2canvas from "html2canvas"
import {
  EnhancedBarChart,
  EnhancedDoughnutChart,
  EnhancedColumnChart,
  EnhancedStackedChart,
  EnhancedStackedBarChart,
  EnhancedStackedColumnChart,
  EnhancedDotPlot,
  EnhancedSlopeGraph,
  EnhancedLineGraph,
} from "./enhanced-charts"

interface ResultsPageProps {
  originalImage?: string
  data: {
    labels: string[]
    values: number[]
  }
  intent: "business" | "earnings" | "comparison" | "general"
  customization: {
    chartType: string
    colors: string[]
    title: string
  }
  onBack: () => void
}

const DESIGN_PRINCIPLES = {
  business: {
    title: "Bar Chart - Best for Business",
    whyBadBullets: [
      "Pie charts require mental math to compare values",
      "Difficult to compare non-adjacent segments accurately",
      "Hard to distinguish between similar-sized slices",
      "3D effects and perspective distortions mislead viewers",
      "Poor scalability with more than 3-4 categories",
    ],
    whyBetterChecks: [
      "✓ Clear linear height comparison for quick decisions",
      "✓ Accurate pre-attentive processing (< 500ms perception)",
      "✓ Easy to compare all values across the board",
      "✓ Scales well with any number of categories",
      "✓ Aligns with business dashboard standards",
    ],
    principles: [
      {
        principle: "Gestalt's Law of Proximity",
        explanation:
          "Bar charts group similar data points together, making it easier to compare values at a glance. The human visual system naturally groups nearby elements.",
        citation: "Gestalt Psychology - Principles of Visual Perception",
      },
      {
        principle: "Pre-attentive Processing",
        explanation:
          "Length comparisons (bar height) are processed in the pre-attentive stage (<500ms), allowing decision-makers to understand data instantly.",
        citation: "Colin Ware - Information Visualization: Perception for Design",
      },
    ],
    alternatives: {
      column: {
        name: "Vertical Column",
        pros: [
          "✓ Familiar format for most business audiences",
          "✓ Compact horizontal space usage",
          "✓ Easy to scan left-to-right",
          "✓ Works well for time-series comparisons",
        ],
        cons: [
          "✗ Can require rotated labels with many categories",
          "✗ Takes more vertical space",
          "✗ Less ideal for long category names",
        ],
      },
      table: {
        name: "Data Table",
        pros: [
          "✓ Precise exact values without estimation",
          "✓ Easy to sort and filter data",
          "✓ Best for detailed analysis",
          "✓ Accessibility friendly",
        ],
        cons: [
          "✗ Slower to grasp overall patterns",
          "✗ Requires reading multiple rows",
          "✗ Not ideal for trend spotting",
        ],
      },
    },
  },
  earnings: {
    title: "Stacked Bar Chart - Best for Financial Data",
    whyBadBullets: [
      "Pie charts hide the relationship between total revenue and components",
      "Difficult to spot trends in financial breakdown over time",
      "Angular measurement errors lead to misrepresentation",
      "One bad slice affects perception of all others",
      "Impossible to show negative values or losses",
    ],
    whyBetterChecks: [
      "✓ Shows both components and total clearly",
      "✓ Easy to compare year-over-year financial trends",
      "✓ Accurate percentage representation",
      "✓ Professional standard for financial reports",
      "✓ Can accommodate negative values and losses",
    ],
    principles: [
      {
        principle: "Magnitude Estimation",
        explanation:
          "Bar lengths are the most accurate pre-attentive attributes for comparing values. Humans judge lengths much more accurately than angles.",
        citation: "Cleveland & McGill - Graphical Perception Study",
      },
      {
        principle: "Compositional Clarity",
        explanation:
          "Stacked bars maintain both part-to-whole relationships while allowing accurate component comparison, critical for financial analysis.",
        citation: "Tufte, E. R. - The Visual Display of Quantitative Information",
      },
    ],
    alternatives: {
      column: {
        name: "Vertical Column",
        pros: [
          "✓ More compact for multi-year comparisons",
          "✓ Easier vertical scanning of totals",
          "✓ Standard in financial dashboards",
        ],
        cons: ["✗ Less clear for component values in middle", "✗ Harder to read when stacked", "✗ More visual clutter"],
      },
      table: {
        name: "Data Table",
        pros: [
          "✓ Exact values prevent misinterpretation",
          "✓ Perfect for compliance and reporting",
          "✓ Supports detailed financial analysis",
        ],
        cons: [
          "✗ No visual pattern recognition",
          "✗ Slower for stakeholder communication",
          "✗ Requires focus and concentration",
        ],
      },
    },
  },
  comparison: {
    title: "Column Chart - Best for Comparison",
    whyBadBullets: [
      "Pie charts make side-by-side comparisons nearly impossible",
      "Angle estimation is inherently inaccurate for human perception",
      "Hard to see which value is larger when slices are similar",
      "Overlapping perception makes decision-making difficult",
      "Statistical rankings are impossible to discern",
    ],
    whyBetterChecks: [
      "✓ Instant visual comparison of all values",
      "✓ Clear ranking and ordering at a glance",
      "✓ Accurate height-based measurement perception",
      "✓ Perfect for A/B comparisons and benchmarking",
      "✓ Works with 2 to 50+ categories",
    ],
    principles: [
      {
        principle: "Height Accuracy",
        explanation:
          "Humans are exceptionally accurate at comparing vertical or horizontal distances. This makes bars vastly superior to angles for comparison tasks.",
        citation: "Colin Ware - Information Visualization: Perception for Design",
      },
      {
        principle: "Cognitive Load Reduction",
        explanation:
          "Bar charts require no mental conversion or calculation. Viewers can make immediate, accurate judgments without cognitive effort.",
        citation: "Dan Roam - The Back of the Napkin",
      },
    ],
    alternatives: {
      bar: {
        name: "Horizontal Bar",
        pros: [
          "✓ Better for long category names",
          "✓ Easier label reading without rotation",
          "✓ More professional appearance",
          "✓ Reduces eye strain for scanning",
        ],
        cons: ["✗ Takes more horizontal space", "✗ Less familiar to general audiences", "✗ Requires more screen width"],
      },
      table: {
        name: "Data Table",
        pros: [
          "✓ Shows exact values and rankings",
          "✓ Enables data sorting and filtering",
          "✓ Best for detailed comparisons",
        ],
        cons: [
          "✗ Comparisons require mental math",
          "✗ Patterns are not obvious visually",
          "✗ Slower comprehension for large datasets",
        ],
      },
    },
  },
  general: {
    title: "Bar Chart - Best for General Data",
    whyBadBullets: [
      "Pie charts reduce complex data to oversimplified visuals",
      "Rainbow coloring introduces unintended bias and confusion",
      "Difficult for colorblind individuals to distinguish segments",
      "No context for data interpretation or decision making",
      "Takes longer to read accurate values from the chart",
    ],
    whyBetterChecks: [
      "✓ Clean, accessible visualization for all audiences",
      "✓ Works well with colorblind-friendly palettes",
      "✓ Supports data labels for precise values",
      "✓ Easy to add context through axis labels",
      "✓ Universally recognized and understood format",
    ],
    principles: [
      {
        principle: "Accessibility",
        explanation:
          "Bar charts are inherently more accessible. Values rely on position and height, not just color, making them readable for everyone.",
        citation: "WCAG 2.1 - Color Contrast Standards",
      },
      {
        principle: "Clarity of Purpose",
        explanation:
          "Simple, direct visualization reduces confusion. Viewers immediately understand what they're looking at without interpretation.",
        citation: "Edward Tufte - Envisioning Information",
      },
    ],
    alternatives: {
      column: {
        name: "Vertical Column",
        pros: ["✓ More compact layout", "✓ Faster left-to-right scanning", "✓ Familiar to general audiences"],
        cons: ["✗ May need label rotation", "✗ Takes more vertical space", "✗ Less ideal for many categories"],
      },
      table: {
        name: "Data Table",
        pros: ["✓ Detailed value inspection", "✓ No visual interpretation needed", "✓ Supports accessibility tools"],
        cons: ["✗ No immediate visual patterns", "✗ Requires row-by-row reading", "✗ Not engaging for presentations"],
      },
    },
  },
}

export default function ResultsPage({ originalImage, data, intent, customization, onBack }: ResultsPageProps) {
  const [feedback, setFeedback] = useState<"positive" | "negative" | null>(null)
  const [feedbackText, setFeedbackText] = useState("")
  const [email, setEmail] = useState("")
  const [submitted, setSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedChartType, setSelectedChartType] = useState<string>("default")
  const compareRef = useRef<HTMLDivElement>(null)

  const chartData = data.labels.map((label, index) => ({
    name: label,
    value: data.values[index],
  }))

  const renderOriginalChart = () => {
    return (
      <div className="h-80 w-full">
        <EnhancedDoughnutChart data={data} intent={intent} colors={customization.colors} />
      </div>
    )
  }

  const renderImprovedChart = () => {
    if (selectedChartType !== "default") {
      switch (selectedChartType) {
        case "bar":
          return (
            <div className="h-80 w-full">
              <EnhancedBarChart data={data} intent={intent} colors={customization.colors} />
            </div>
          )
        case "column":
          return (
            <div className="h-80 w-full">
              <EnhancedColumnChart data={data} intent={intent} colors={customization.colors} />
            </div>
          )
        case "stackedBar":
          return (
            <div className="h-80 w-full">
              <EnhancedStackedBarChart data={data} intent={intent} colors={customization.colors} />
            </div>
          )
        case "stackedColumn":
          return (
            <div className="h-80 w-full">
              <EnhancedStackedColumnChart data={data} intent={intent} colors={customization.colors} />
            </div>
          )
        case "dotPlot":
          return (
            <div className="h-80 w-full">
              <EnhancedDotPlot data={data} intent={intent} colors={customization.colors} />
            </div>
          )
        case "slopeGraph":
          return (
            <div className="h-80 w-full">
              <EnhancedSlopeGraph data={data} intent={intent} colors={customization.colors} />
            </div>
          )
        case "lineGraph":
          return (
            <div className="h-80 w-full">
              <EnhancedLineGraph data={data} intent={intent} colors={customization.colors} />
            </div>
          )
        case "table":
          return (
            <div className="h-80 w-full overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-slate-50 dark:bg-slate-800">
                    <th className="px-4 py-2 text-left font-semibold">Category</th>
                    <th className="px-4 py-2 text-right font-semibold">Value</th>
                    <th className="px-4 py-2 text-right font-semibold">Percentage</th>
                  </tr>
                </thead>
                <tbody>
                  {data.labels.map((label, index) => {
                    const total = data.values.reduce((a, b) => a + b, 0)
                    const percentage = ((data.values[index] / total) * 100).toFixed(1)
                    return (
                      <tr key={index} className="border-b hover:bg-slate-50 dark:hover:bg-slate-800">
                        <td className="px-4 py-2">{label}</td>
                        <td className="px-4 py-2 text-right font-medium">{data.values[index]}</td>
                        <td className="px-4 py-2 text-right">{percentage}%</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )
      }
    }

    switch (intent) {
      case "business":
        return (
          <div className="h-80 w-full">
            <EnhancedBarChart data={data} intent={intent} colors={customization.colors} />
          </div>
        )
      case "earnings":
        return (
          <div className="h-80 w-full">
            <EnhancedStackedChart data={data} intent={intent} colors={customization.colors} />
          </div>
        )
      case "comparison":
        return (
          <div className="h-80 w-full">
            <EnhancedColumnChart data={data} intent={intent} colors={customization.colors} />
          </div>
        )
      case "general":
        return (
          <div className="h-80 w-full">
            <EnhancedBarChart data={data} intent={intent} colors={customization.colors} />
          </div>
        )
    }
  }

  const handleShareToSocial = async (platform: "twitter" | "linkedin" | "facebook") => {
    if (!compareRef.current) return

    try {
      const canvas = await html2canvas(compareRef.current, { backgroundColor: "#ffffff" })
      const imageUrl = canvas.toDataURL("image/png")

      const text = `Check out how @SMARTChartAI improved this pie chart into a more effective ${intent} visualization! 📊✨`

      const urls = {
        twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(window.location.href)}`,
        linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`,
        facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`,
      }

      window.open(urls[platform], "_blank", "width=600,height=400")
    } catch (error) {
      console.error("Error sharing:", error)
    }
  }

  const handleDownloadComparison = async () => {
    if (!compareRef.current) return

    try {
      const canvas = await html2canvas(compareRef.current, {
        backgroundColor: "#ffffff",
        allowTaint: true,
        useCORS: true,
        scale: 2,
        logging: false,
      })
      const link = document.createElement("a")
      link.href = canvas.toDataURL("image/png")
      link.download = `chart-comparison-${Date.now()}.png`
      link.click()
    } catch (error) {
      console.error("[v0] Error downloading:", error)
      alert("Failed to download comparison. Please try again.")
    }
  }

  const handleSubmitFeedback = async () => {
    if (!feedback) return

    setIsSubmitting(true)
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sentiment: feedback,
          comment: feedbackText,
          email: email,
          chartIntent: intent,
          dataLabels: data.labels,
          dataValues: data.values,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to submit feedback")
      }

      setSubmitted(true)
      console.log("[v0] Feedback submitted successfully")
    } catch (error) {
      console.error("[v0] Error submitting feedback:", error)
      alert("Failed to submit feedback. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const principles = DESIGN_PRINCIPLES[intent]

  const getAlternativeChartOptions = () => {
    const intentAlternatives: Record<string, string> = {
      business: "column",
      earnings: "column",
      comparison: "bar",
      general: "column",
    }

    const alternativeChart = intentAlternatives[intent] || "column"

    const chartNames: Record<string, string> = {
      bar: "Horizontal Bar",
      column: "Vertical Column",
      stackedBar: "Stacked Bar",
      stackedColumn: "Stacked Column",
      dotPlot: "Dot Plot",
      slopeGraph: "Slope Graph",
      lineGraph: "Line Graph",
    }

    const chartDescriptions: Record<string, string> = {
      bar: "Compare values with readable horizontal layout",
      column: "Standard vertical comparison format",
      stackedBar: "Show composition with horizontal bars",
      stackedColumn: "Vertical stacking for comparison",
      dotPlot: "Simple and elegant value display",
      slopeGraph: "Compare changes across categories",
      lineGraph: "Show trends and patterns over values",
    }

    return [
      {
        id: alternativeChart,
        name: chartNames[alternativeChart] || alternativeChart,
        description: chartDescriptions[alternativeChart] || "Alternative visualization",
      },
      { id: "table", name: "Data Table", description: "Precise values and detailed inspection" },
    ]
  }

  const getSelectedPrinciples = () => {
    if (selectedChartType === "default") {
      return principles.whyBetterChecks
    }

    const alternatives = principles.alternatives || {}
    const selectedAlt = alternatives[selectedChartType as keyof typeof alternatives]
    if (selectedAlt) {
      return selectedAlt.pros
    }
    return principles.whyBetterChecks
  }

  return (
    <div className="space-y-8">
      {/* Before & After Comparison */}
      <Card className="overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-700">
          <CardTitle>Before & After Comparison</CardTitle>
          <CardDescription>See how the redesign improves clarity and impact</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <div ref={compareRef} className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Before - Why It's Bad */}
              <div className="rounded-lg border-2 border-orange-200 bg-orange-50 p-4 dark:border-orange-900 dark:bg-orange-950">
                <h3 className="mb-4 font-semibold text-orange-900 dark:text-orange-100">Before: Original Pie Chart</h3>
                <div className="rounded bg-white p-4 dark:bg-slate-900 mb-4">
                  {originalImage ? (
                    <img
                      src={originalImage || "/placeholder.svg"}
                      alt="Original uploaded pie chart"
                      className="w-full h-auto rounded"
                    />
                  ) : (
                    renderOriginalChart()
                  )}
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-orange-900 dark:text-orange-100">
                    Why the pie chart is limited:
                  </p>
                  <ul className="space-y-1.5">
                    {principles.whyBadBullets.map((bullet, index) => (
                      <li key={index} className="flex gap-2 text-sm text-orange-800 dark:text-orange-200">
                        <span className="flex-shrink-0">✗</span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* After - Why It's Better */}
              <div className="rounded-lg border-2 border-green-200 bg-green-50 p-4 dark:border-green-900 dark:bg-green-950">
                <h3 className="mb-4 font-semibold text-green-900 dark:text-green-100">
                  {selectedChartType === "default"
                    ? principles.title
                    : `Alternative: ${principles.alternatives?.[selectedChartType as keyof typeof principles.alternatives]?.name || principles.title}`}
                </h3>
                <div className="rounded bg-white p-4 dark:bg-slate-900 mb-4">{renderImprovedChart()}</div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-green-900 dark:text-green-100">
                    {selectedChartType === "default" ? "Why this redesign is better:" : "Advantages of this format:"}
                  </p>
                  <ul className="space-y-1.5">
                    {getSelectedPrinciples().map((check, index) => (
                      <li key={index} className="flex gap-2 text-sm text-green-800 dark:text-green-200">
                        <span className="flex-shrink-0 font-semibold text-green-600 dark:text-green-400">✓</span>
                        <span>{check.replace("✓ ", "")}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Alternative Chart Type Selector */}
            <div className="mt-6 pt-6 border-t">
              <p className="mb-3 text-sm font-semibold text-foreground">Try alternative visualizations:</p>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant={selectedChartType === "default" ? "default" : "outline"}
                  onClick={() => setSelectedChartType("default")}
                  className="flex flex-col items-start h-auto py-2 px-3"
                >
                  <span className="font-medium">Recommended</span>
                  <span className="text-xs opacity-70">Best choice for this purpose</span>
                </Button>
                {getAlternativeChartOptions().map((chart) => (
                  <Button
                    key={chart.id}
                    size="sm"
                    variant={selectedChartType === chart.id ? "default" : "outline"}
                    onClick={() => setSelectedChartType(chart.id)}
                    className="flex flex-col items-start h-auto py-2 px-3"
                  >
                    <span className="font-medium">{chart.name}</span>
                    <span className="text-xs opacity-70">{chart.description}</span>
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {/* Share & Download Buttons */}
          <div className="mt-6 flex flex-wrap gap-3 border-t pt-6">
            <Button
              size="lg"
              onClick={handleDownloadComparison}
              className="gap-2 bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Download className="h-5 w-5" />
              Download Before & After
            </Button>

            <div className="flex gap-2 ml-auto">
              <Button
                size="icon"
                variant="outline"
                onClick={() => handleShareToSocial("twitter")}
                title="Share on Twitter"
                className="h-10 w-10"
              >
                <Twitter className="h-5 w-5" />
              </Button>
              <Button
                size="icon"
                variant="outline"
                onClick={() => handleShareToSocial("linkedin")}
                title="Share on LinkedIn"
                className="h-10 w-10"
              >
                <Linkedin className="h-5 w-5" />
              </Button>
              <Button
                size="icon"
                variant="outline"
                onClick={() => handleShareToSocial("facebook")}
                title="Share on Facebook"
                className="h-10 w-10"
              >
                <Facebook className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Design Principles Explanation */}
      <Card>
        <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-700">
          <CardTitle>The Science Behind This Redesign</CardTitle>
          <CardDescription>Backed by cognitive science and information visualization research</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="space-y-6">
            {principles.principles.map((item, index) => (
              <div key={index} className="border-l-4 border-blue-500 pl-4">
                <h4 className="mb-2 font-semibold text-foreground">{item.principle}</h4>
                <p className="mb-2 text-sm text-muted-foreground">{item.explanation}</p>
                <p className="text-xs italic text-muted-foreground">— {item.citation}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* User Feedback Section */}
      <Card>
        <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-700">
          <CardTitle>Help Us Improve & Redesign Another Chart</CardTitle>
          <CardDescription>
            Your feedback directly shapes SMART CHART. Share your thoughts, then create another transformation.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          {!submitted ? (
            <div className="space-y-4">
              {/* Feedback Prompt */}
              <div className="rounded-lg bg-blue-50 p-4 dark:bg-blue-950 border border-blue-200 dark:border-blue-800">
                <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                  How helpful was this redesign? Your insights help us create better charts for everyone.
                </p>
              </div>

              {/* Feedback Buttons */}
              <div className="flex gap-3">
                <Button
                  size="lg"
                  variant={feedback === "positive" ? "default" : "outline"}
                  onClick={() => setFeedback("positive")}
                  className="flex-1 gap-2"
                >
                  <ThumbsUp className="h-4 w-4" />
                  This helps me a lot!
                </Button>
                <Button
                  size="lg"
                  variant={feedback === "negative" ? "destructive" : "outline"}
                  onClick={() => setFeedback("negative")}
                  className="flex-1 gap-2"
                >
                  <ThumbsDown className="h-4 w-4" />
                  Could be better
                </Button>
              </div>

              {/* Feedback Text Area */}
              <div>
                <label className="text-sm font-medium">What's on your mind? (optional)</label>
                <textarea
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  placeholder="Tell us what worked, what didn't, or what else you'd like to see..."
                  className="mt-2 min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Email Input */}
              <div>
                <label className="text-sm font-medium">Email (optional, for updates)</label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="mt-2"
                />
              </div>

              {/* Submit and Continue Buttons */}
              <div className="flex gap-3 flex-col sm:flex-row">
                <Button
                  size="lg"
                  onClick={handleSubmitFeedback}
                  disabled={!feedback || isSubmitting}
                  className="flex-1"
                >
                  {isSubmitting ? "Submitting..." : "Submit Feedback"}
                </Button>
              </div>
            </div>
          ) : (
            <div className="rounded-lg bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 p-6 text-center border border-green-200 dark:border-green-800">
              <div className="mb-4 text-4xl">🎉</div>
              <p className="font-semibold text-green-900 dark:text-green-100 text-lg">
                Thank you for helping us improve SMART CHART!
              </p>
              <p className="mt-2 text-sm text-green-800 dark:text-green-200">
                Your feedback is invaluable and will help us create even better visualizations for everyone.
              </p>

              {/* Call to Action */}
              <div className="mt-6 space-y-3">
                <p className="text-sm font-medium text-green-900 dark:text-green-100">
                  Ready to transform another chart?
                </p>
                <Button size="lg" onClick={onBack} className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                  Re-bake Another Pie
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
