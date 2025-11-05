"use client"
import { useState } from "react"
import { ArrowLeft, Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface ChartData {
  labels: string[]
  values: number[]
}

interface DataConfirmationProps {
  data: ChartData
  onConfirm: (data: ChartData) => void
  onBack: () => void
}

export default function DataConfirmation({ data, onConfirm, onBack }: DataConfirmationProps) {
  const [labels, setLabels] = useState<string[]>(data.labels)
  const [values, setValues] = useState<number[]>(data.values)
  const [errors, setErrors] = useState<string[]>([])

  const handleLabelChange = (index: number, value: string) => {
    const newLabels = [...labels]
    newLabels[index] = value
    setLabels(newLabels)
  }

  const handleValueChange = (index: number, value: string) => {
    const newValues = [...values]
    newValues[index] = value === "" ? 0 : Number.parseFloat(value)
    setValues(newValues)
  }

  const handleAddRow = () => {
    setLabels([...labels, `Category ${labels.length + 1}`])
    setValues([...values, 0])
  }

  const handleDeleteRow = (index: number) => {
    if (labels.length > 1) {
      setLabels(labels.filter((_, i) => i !== index))
      setValues(values.filter((_, i) => i !== index))
    }
  }

  const validateData = () => {
    const newErrors: string[] = []

    if (labels.length === 0) {
      newErrors.push("You must have at least one data point")
    }

    if (labels.some((label) => label.trim() === "")) {
      newErrors.push("All labels must be filled in")
    }

    if (values.some((val) => isNaN(val) || val < 0)) {
      newErrors.push("All values must be valid positive numbers")
    }

    setErrors(newErrors)
    return newErrors.length === 0
  }

  const handleConfirm = () => {
    if (validateData()) {
      onConfirm({
        labels,
        values,
      })
    }
  }

  const total = values.reduce((sum, val) => sum + val, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Verify Extracted Data</h2>
          <p className="mt-2 text-muted-foreground">
            Review and adjust the data extracted from your chart. Make sure the labels and values are correct.
          </p>
        </div>
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
      </div>

      {/* Errors */}
      {errors.length > 0 && (
        <Card className="border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-900/20">
          <CardContent className="pt-6">
            <ul className="list-inside space-y-1 text-sm text-red-700 dark:text-red-200">
              {errors.map((error, index) => (
                <li key={index}>• {error}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Data Table */}
      <Card>
        <CardHeader>
          <CardTitle>Chart Data</CardTitle>
          <CardDescription>Edit the labels and values as needed</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="px-4 py-2 text-left font-semibold text-foreground">Label</th>
                  <th className="px-4 py-2 text-right font-semibold text-foreground">Value</th>
                  <th className="px-4 py-2 text-right font-semibold text-foreground">Percentage</th>
                  <th className="px-4 py-2 text-center font-semibold text-foreground">Action</th>
                </tr>
              </thead>
              <tbody>
                {labels.map((label, index) => (
                  <tr key={index} className="border-b hover:bg-muted/50">
                    <td className="px-4 py-3">
                      <input
                        type="text"
                        value={label}
                        onChange={(e) => handleLabelChange(index, e.target.value)}
                        className="w-full rounded-md border border-input bg-background px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        value={values[index]}
                        onChange={(e) => handleValueChange(index, e.target.value)}
                        className="w-full rounded-md border border-input bg-background px-2 py-1 text-sm text-right focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </td>
                    <td className="px-4 py-3 text-right text-muted-foreground">
                      {total > 0 ? ((values[index] / total) * 100).toFixed(1) : "0"}%
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => handleDeleteRow(index)}
                        disabled={labels.length === 1}
                        className="rounded-md p-1 hover:bg-red-100 disabled:opacity-50 dark:hover:bg-red-900/30"
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Add Row Button */}
          <Button variant="outline" onClick={handleAddRow} className="w-full bg-transparent">
            <Plus className="mr-2 h-4 w-4" />
            Add Data Point
          </Button>

          {/* Summary */}
          <Card className="bg-blue-50 dark:bg-slate-800">
            <CardContent className="pt-6">
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Total Points</p>
                  <p className="text-lg font-semibold">{labels.length}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Total Value</p>
                  <p className="text-lg font-semibold">{total.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Largest Value</p>
                  <p className="text-lg font-semibold">{Math.max(...values).toFixed(2)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack} className="flex-1 bg-transparent">
          Back
        </Button>
        <Button onClick={handleConfirm} size="lg" className="flex-1">
          Confirm Data
        </Button>
      </div>
    </div>
  )
}
