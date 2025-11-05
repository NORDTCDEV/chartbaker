"use client"
import { BarChart3, TrendingUp, PieChart, Zap, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface ChartData {
  labels: string[]
  values: number[]
}

interface IntentSelectorProps {
  data: ChartData
  onIntentSelect: (intent: "comparison" | "distribution" | "composition" | "trend") => void
  onBack: () => void
}

const intents = [
  {
    id: "comparison" as const,
    title: "Comparison",
    description: "Compare values across categories",
    icon: BarChart3,
    recommendation: "Bar or Column charts are ideal for comparing values.",
  },
  {
    id: "trend" as const,
    title: "Trend",
    description: "Show how values change over time",
    icon: TrendingUp,
    recommendation: "Line charts excel at showing trends and patterns.",
  },
  {
    id: "composition" as const,
    title: "Composition",
    description: "Show parts of a whole",
    icon: PieChart,
    recommendation: "Stacked bars or area charts work well for composition.",
  },
  {
    id: "distribution" as const,
    title: "Distribution",
    description: "Show frequency or spread of values",
    icon: Zap,
    recommendation: "Histograms or scatter plots reveal distributions.",
  },
]

export default function IntentSelector({ data, onIntentSelect, onBack }: IntentSelectorProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">What's your intent?</h2>
          <p className="mt-2 text-muted-foreground">Help us understand what story your data tells</p>
        </div>
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {intents.map((intent) => {
          const Icon = intent.icon
          return (
            <Card
              key={intent.id}
              className="cursor-pointer transition-all hover:border-primary hover:shadow-lg"
              onClick={() => onIntentSelect(intent.id)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Icon className="h-5 w-5 text-primary" />
                      {intent.title}
                    </CardTitle>
                    <CardDescription>{intent.description}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground italic">{intent.recommendation}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card className="bg-blue-50 dark:bg-slate-800">
        <CardHeader>
          <CardTitle className="text-base">Your Data</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Data Points</p>
              <p className="text-lg font-semibold">{data.labels.length}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Value Range</p>
              <p className="text-lg font-semibold">
                {Math.min(...data.values)} - {Math.max(...data.values)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
