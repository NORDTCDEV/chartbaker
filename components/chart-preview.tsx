"use client"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface ChartData {
  labels: string[]
  values: number[]
}

interface CustomizationOptions {
  chartType: string
  colors: string[]
  title: string
}

interface ChartPreviewProps {
  data: ChartData
  intent: "comparison" | "distribution" | "composition" | "trend"
  customization: CustomizationOptions
}

export default function ChartPreview({ data, intent, customization }: ChartPreviewProps) {
  const chartData = data.labels.map((label, index) => ({
    name: label,
    value: data.values[index],
  }))

  const chartColor = customization.colors[0]

  const getRecommendedChart = () => {
    switch (intent) {
      case "comparison":
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill={chartColor} />
            </BarChart>
          </ResponsiveContainer>
        )
      case "trend":
        return (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke={chartColor} strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        )
      case "composition":
        return (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={chartData} dataKey="value" nameKey="name" label>
                {chartData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={customization.colors[index % customization.colors.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )
      case "distribution":
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill={chartColor} />
            </BarChart>
          </ResponsiveContainer>
        )
      default:
        return null
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{customization.title}</CardTitle>
        <CardDescription>{intent.charAt(0).toUpperCase() + intent.slice(1)} visualization</CardDescription>
      </CardHeader>
      <CardContent>{getRecommendedChart()}</CardContent>
    </Card>
  )
}
