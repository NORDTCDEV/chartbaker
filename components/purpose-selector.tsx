"use client"

import { BarChart3, TrendingUp, Briefcase, Target, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface PurposeSelectorProps {
  onPurposeSelect: (purpose: "business" | "earnings" | "general" | "comparison") => void
  onBack: () => void
}

const purposes = [
  {
    id: "business" as const,
    title: "Business Analysis",
    description: "Market share, sales breakdown, customer segments",
    icon: Briefcase,
    recommendation: "Best for comparing business metrics and performance",
  },
  {
    id: "earnings" as const,
    title: "Financial/Earnings Report",
    description: "Revenue streams, expense breakdown, profit margins",
    icon: TrendingUp,
    recommendation: "Optimized for financial data and quarterly reports",
  },
  {
    id: "comparison" as const,
    title: "Comparison",
    description: "Compare values across different categories",
    icon: BarChart3,
    recommendation: "Best for highlighting differences and rankings",
  },
  {
    id: "general" as const,
    title: "General Purpose",
    description: "Survey results, distributions, any categorical data",
    icon: Target,
    recommendation: "Works well for any type of categorical information",
  },
]

export default function PurposeSelector({ onPurposeSelect, onBack }: PurposeSelectorProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">What's the purpose of your chart?</h2>
          <p className="mt-2 text-muted-foreground">Help us recommend the best redesign approach</p>
        </div>
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {purposes.map((purpose) => {
          const Icon = purpose.icon
          return (
            <Card
              key={purpose.id}
              className="cursor-pointer transition-all hover:border-primary hover:shadow-lg"
              onClick={() => onPurposeSelect(purpose.id)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="flex items-center gap-2">
                      <Icon className="h-5 w-5 text-primary" />
                      {purpose.title}
                    </CardTitle>
                    <CardDescription className="mt-1">{purpose.description}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground italic">{purpose.recommendation}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
