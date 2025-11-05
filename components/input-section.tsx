"use client"

import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

interface ChartData {
  labels: string[]
  values: number[]
}

interface InputSectionProps {
  onSubmit: (data: ChartData) => void
}

export default function InputSection({ onSubmit }: InputSectionProps) {
  const [labels, setLabels] = useState(["Q1", "Q2", "Q3", "Q4"])
  const [values, setValues] = useState(["45000", "52000", "48000", "61000"])
  const [inputMode, setInputMode] = useState<"manual" | "csv" | "json">("manual")
  const [csvText, setCsvText] = useState("")

  const handleAddRow = () => {
    setLabels([...labels, `Label ${labels.length + 1}`])
    setValues([...values, "0"])
  }

  const handleRemoveRow = (index: number) => {
    setLabels(labels.filter((_, i) => i !== index))
    setValues(values.filter((_, i) => i !== index))
  }

  const handleLabelChange = (index: number, value: string) => {
    const newLabels = [...labels]
    newLabels[index] = value
    setLabels(newLabels)
  }

  const handleValueChange = (index: number, value: string) => {
    const newValues = [...values]
    newValues[index] = value
    setValues(newValues)
  }

  const handleCSVSubmit = () => {
    const lines = csvText.trim().split("\n")
    const newLabels: string[] = []
    const newValues: string[] = []

    lines.forEach((line) => {
      const [label, value] = line.split(",").map((s) => s.trim())
      if (label && value) {
        newLabels.push(label)
        newValues.push(value)
      }
    })

    if (newLabels.length > 0) {
      setLabels(newLabels)
      setValues(newValues)
      setInputMode("manual")
      setCsvText("")
    }
  }

  const handleSubmit = () => {
    const validValues = values.every((v) => !isNaN(Number.parseFloat(v)) && v.trim() !== "")
    if (validValues && labels.length > 0) {
      onSubmit({
        labels,
        values: values.map((v) => Number.parseFloat(v)),
      })
    }
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle>Input Data</CardTitle>
          <CardDescription>Choose how to enter your data</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Button variant={inputMode === "manual" ? "default" : "outline"} onClick={() => setInputMode("manual")}>
              Manual Entry
            </Button>
            <Button variant={inputMode === "csv" ? "default" : "outline"} onClick={() => setInputMode("csv")}>
              CSV
            </Button>
            <Button
              variant={inputMode === "json" ? "default" : "outline"}
              onClick={() => setInputMode("json")}
              disabled
            >
              JSON (Soon)
            </Button>
          </div>
        </CardContent>
      </Card>

      {inputMode === "manual" && (
        <>
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Data Points</CardTitle>
              <CardDescription>Enter labels and values for your chart</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {labels.map((label, index) => (
                  <div key={index} className="flex gap-3">
                    <Input
                      placeholder="Label"
                      value={label}
                      onChange={(e) => handleLabelChange(index, e.target.value)}
                    />
                    <Input
                      placeholder="Value"
                      type="number"
                      value={values[index]}
                      onChange={(e) => handleValueChange(index, e.target.value)}
                      className="w-32"
                    />
                    <Button variant="ghost" size="icon" onClick={() => handleRemoveRow(index)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>

              <Button variant="outline" className="mt-4 w-full bg-transparent" onClick={handleAddRow}>
                <Plus className="mr-2 h-4 w-4" />
                Add Data Point
              </Button>
            </CardContent>
          </Card>

          <div className="flex gap-3 md:col-span-2">
            <Button size="lg" className="flex-1" onClick={handleSubmit}>
              Continue to Intent Selection
            </Button>
          </div>
        </>
      )}

      {inputMode === "csv" && (
        <>
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Paste CSV Data</CardTitle>
              <CardDescription>Format: Label, Value (one per line)</CardDescription>
            </CardHeader>
            <CardContent>
              <textarea
                placeholder="Q1,45000&#10;Q2,52000&#10;Q3,48000&#10;Q4,61000"
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                className="h-48 w-full rounded-md border border-input bg-background p-3 font-mono text-sm"
              />

              <div className="mt-4 flex gap-3">
                <Button variant="outline" className="flex-1 bg-transparent" onClick={() => setInputMode("manual")}>
                  Cancel
                </Button>
                <Button className="flex-1" onClick={handleCSVSubmit}>
                  Load CSV
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
