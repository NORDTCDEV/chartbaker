"use client"

import { useEffect, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"

interface Feedback {
  id: string
  sentiment: "positive" | "negative" | "neutral"
  comment: string | null
  email: string | null
  chart_intent: string
  data_labels: string[]
  data_values: number[]
  created_at: string
}

export default function FeedbackPage() {
  const [feedback, setFeedback] = useState<Feedback[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchFeedback() {
      try {
        const response = await fetch("/api/feedback")
        const result = await response.json()

        if (!result.success) {
          setError(result.error)
          return
        }

        setFeedback(result.data || [])
      } catch (err) {
        setError("Failed to load feedback")
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchFeedback()
  }, [])

  const exportToCSV = () => {
    if (feedback.length === 0) return

    const headers = ["Date", "Sentiment", "Intent", "Comment", "Email", "Data Labels", "Data Values"]
    const rows = feedback.map((item) => [
      new Date(item.created_at).toLocaleString(),
      item.sentiment,
      item.chart_intent,
      item.comment || "",
      item.email || "",
      item.data_labels.join("; "),
      item.data_values.join("; "),
    ])

    const csvContent = [
      headers.join(","),
      ...rows.map((row) =>
        row
          .map((cell) => {
            const cellStr = String(cell)
            // Escape commas and quotes
            if (cellStr.includes(",") || cellStr.includes('"') || cellStr.includes("\n")) {
              return `"${cellStr.replace(/"/g, '""')}"`
            }
            return cellStr
          })
          .join(","),
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)

    link.setAttribute("href", url)
    link.setAttribute("download", `feedback-${new Date().toISOString().split("T")[0]}.csv`)
    link.style.visibility = "hidden"

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const sentimentColor = {
    positive: "bg-green-100 text-green-800",
    negative: "bg-red-100 text-red-800",
    neutral: "bg-gray-100 text-gray-800",
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-8">
        <div className="text-center text-white">Loading feedback...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">User Feedback</h1>
            <p className="text-slate-300">
              Collected feedback from {feedback.length} users - Use this to improve chart redesigns
            </p>
          </div>
          {feedback.length > 0 && (
            <Button onClick={exportToCSV} className="bg-blue-600 hover:bg-blue-700">
              <Download className="w-4 h-4 mr-2" />
              Export to CSV
            </Button>
          )}
        </div>

        {error && (
          <Card className="mb-6 bg-red-50 border-red-200">
            <CardContent className="pt-6">
              <p className="text-red-800">Error: {error}</p>
            </CardContent>
          </Card>
        )}

        {feedback.length === 0 ? (
          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="pt-6">
              <p className="text-slate-300 text-center">
                No feedback yet. Users will submit feedback after redesigning charts.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="bg-slate-800 border border-slate-700 rounded-lg overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700 bg-slate-900">
                  <th className="px-4 py-3 text-left text-slate-300 font-semibold">Date</th>
                  <th className="px-4 py-3 text-left text-slate-300 font-semibold">Sentiment</th>
                  <th className="px-4 py-3 text-left text-slate-300 font-semibold">Intent</th>
                  <th className="px-4 py-3 text-left text-slate-300 font-semibold">Comment</th>
                  <th className="px-4 py-3 text-left text-slate-300 font-semibold">Email</th>
                  <th className="px-4 py-3 text-left text-slate-300 font-semibold">Data</th>
                </tr>
              </thead>
              <tbody>
                {feedback.map((item, idx) => (
                  <tr key={item.id} className={idx % 2 === 0 ? "bg-slate-800" : "bg-slate-750"}>
                    <td className="px-4 py-3 text-slate-200">{new Date(item.created_at).toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <Badge className={sentimentColor[item.sentiment]}>{item.sentiment}</Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-200">{item.chart_intent}</td>
                    <td className="px-4 py-3 text-slate-200 max-w-xs truncate">{item.comment || "-"}</td>
                    <td className="px-4 py-3 text-slate-200">{item.email || "-"}</td>
                    <td className="px-4 py-3 text-slate-200 text-xs">
                      {item.data_labels.length > 0 && (
                        <div>
                          <div className="font-semibold">Labels: {item.data_labels.join(", ")}</div>
                          <div>Values: {item.data_values.join(", ")}</div>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
