"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Upload, Loader2, AlertCircle, Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { extractDataFromImage } from "@/lib/image-parser"

interface UploadAndVerifyProps {
  onConfirm: (data: { labels: string[]; values: number[] }, imageUrl: string) => void
  isProcessing: boolean
}

export default function UploadAndVerify({ onConfirm, isProcessing }: UploadAndVerifyProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [uploadMode, setUploadMode] = useState<"image" | "manual">("image")

  // Data from extraction or manual entry
  const [labels, setLabels] = useState(["Category A", "Category B", "Category C"])
  const [values, setValues] = useState([30, 25, 45])
  const [dataExtracted, setDataExtracted] = useState(false)

  const handleFileSelect = async (file: File) => {
    setError(null)

    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file (PNG, JPG, etc.)")
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be less than 5MB")
      return
    }

    try {
      const reader = new FileReader()
      reader.onload = async (e) => {
        const base64String = e.target?.result as string
        setSelectedImage(base64String)

        // Extract data from image
        const extractedData = await extractDataFromImage(base64String)

        if (extractedData) {
          setLabels(extractedData.labels)
          setValues(extractedData.values)
          setDataExtracted(true)
          setUploadMode("verify")
        } else {
          setError("Could not extract data from image. Please adjust the image or enter data manually.")
        }
      }
      reader.readAsDataURL(file)
    } catch (err) {
      setError("Failed to process image. Please try again.")
      console.error(err)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file) handleFileSelect(file)
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.currentTarget.files?.[0]
    if (file) handleFileSelect(file)
  }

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

  const total = values.reduce((sum, val) => sum + val, 0)

  const handleConfirm = () => {
    if (labels.length > 0 && values.every((v) => !isNaN(v) && v >= 0)) {
      onConfirm({ labels, values }, selectedImage || "")
    }
  }

  return (
    <div className="space-y-6">
      {/* Step 1: Upload or Choose Manual Entry */}
      {uploadMode === "image" && !dataExtracted && (
        <>
          <div>
            <h2 className="text-2xl font-bold text-foreground">🥧 Re-bake Your Pie</h2>
            <p className="mt-2 text-muted-foreground">
              Drag and drop a pie chart into the oven and we'll transform it into a delicious visualization!
            </p>
          </div>

          <Card>
            <CardContent className="pt-6">
              {isProcessing && (
                <div className="rounded-lg border-2 border-blue-300 bg-blue-50 p-8 text-center dark:bg-slate-800 dark:border-blue-600">
                  <Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-600" />
                  <p className="mt-3 text-sm font-medium text-foreground">Heating up your pie...</p>
                </div>
              )}

              {!isProcessing && (
                <>
                  <div
                    onDrop={handleDrop}
                    onDragOver={(e) => e.preventDefault()}
                    className="rounded-lg border-2 border-dashed border-gray-300 p-8 text-center transition-colors hover:border-blue-500 dark:border-gray-600 dark:hover:border-blue-400"
                  >
                    <Upload className="mx-auto h-8 w-8 text-gray-400" />
                    <p className="mt-3 text-sm font-medium text-foreground">Drop your pie chart here to start baking</p>
                    <p className="text-xs text-muted-foreground">PNG, JPG, and other image formats welcome</p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileInputChange}
                      className="hidden"
                    />
                    <Button
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-4 bg-white dark:bg-slate-900"
                    >
                      🗂️ Browse Files
                    </Button>
                  </div>

                  {error && (
                    <div className="mt-4 flex gap-3 rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-900/20">
                      <AlertCircle className="h-5 w-5 flex-shrink-0 text-red-600" />
                      <div>
                        <p className="font-medium text-red-900 dark:text-red-100">Oops! The pie didn't bake right</p>
                        <p className="mt-1 text-sm text-red-800 dark:text-red-200">{error}</p>
                        <p className="mt-2 text-sm text-red-800 dark:text-red-200">
                          <button onClick={() => setUploadMode("manual")} className="underline hover:text-red-900">
                            Try entering the recipe manually instead
                          </button>
                        </p>
                      </div>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {/* Step 2: Manual Entry Option */}
      {uploadMode === "manual" && !dataExtracted && (
        <>
          <div>
            <h2 className="text-2xl font-bold text-foreground">📝 Enter Your Recipe</h2>
            <p className="mt-2 text-muted-foreground">Tell us the ingredients and we'll bake something better.</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Chart Data</CardTitle>
              <CardDescription>Add your data points</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="px-4 py-2 text-left font-semibold">Label</th>
                      <th className="px-4 py-2 text-right font-semibold">Value</th>
                      <th className="px-4 py-2 text-right font-semibold">Percentage</th>
                      <th className="px-4 py-2 text-center font-semibold">Action</th>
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

              <Button variant="outline" onClick={handleAddRow} className="w-full bg-transparent">
                <Plus className="mr-2 h-4 w-4" />
                Add Data Point
              </Button>
            </CardContent>
          </Card>
        </>
      )}

      {/* Step 3: Verify Data with Image and Table */}
      {(dataExtracted || uploadMode === "manual") && (
        <>
          <div>
            <h2 className="text-2xl font-bold text-foreground">✨ Check Your Ingredients</h2>
            <p className="mt-2 text-muted-foreground">
              {selectedImage
                ? "Make sure all the ingredients from your pie chart look right!"
                : "Review your recipe before we start baking."}
            </p>
          </div>

          {/* Image and Data Side by Side */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Original Image */}
            {selectedImage && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Original Chart</CardTitle>
                </CardHeader>
                <CardContent>
                  <img
                    src={selectedImage || "/placeholder.svg"}
                    alt="Uploaded pie chart"
                    className="w-full h-auto rounded-lg border border-input"
                  />
                </CardContent>
              </Card>
            )}

            {/* Data Table */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Extracted Data</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="px-4 py-2 text-left font-semibold">Label</th>
                        <th className="px-4 py-2 text-right font-semibold">Value</th>
                        <th className="px-4 py-2 text-right font-semibold">%</th>
                      </tr>
                    </thead>
                    <tbody>
                      {labels.map((label, index) => (
                        <tr key={index} className="border-b">
                          <td className="px-4 py-3 text-foreground">{label}</td>
                          <td className="px-4 py-3 text-right font-medium">{values[index]}</td>
                          <td className="px-4 py-3 text-right text-muted-foreground">
                            {total > 0 ? ((values[index] / total) * 100).toFixed(1) : "0"}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="rounded-lg bg-blue-50 p-4 dark:bg-slate-800">
                  <p className="text-xs text-muted-foreground">Total Value: {total.toFixed(2)}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Edit Data Option */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Adjust Data</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="px-4 py-2 text-left font-semibold">Label</th>
                      <th className="px-4 py-2 text-right font-semibold">Value</th>
                      <th className="px-4 py-2 text-center font-semibold">Action</th>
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

              <Button variant="outline" onClick={handleAddRow} className="w-full bg-transparent">
                <Plus className="mr-2 h-4 w-4" />
                Add Data Point
              </Button>
            </CardContent>
          </Card>

          {/* Confirm Button */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setDataExtracted(false)
                setUploadMode("image")
                setSelectedImage(null)
                setLabels(["Category A", "Category B", "Category C"])
                setValues([30, 25, 45])
                setError(null)
              }}
              className="flex-1 bg-transparent"
            >
              Back
            </Button>
            <Button onClick={handleConfirm} size="lg" className="flex-1">
              Continue
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
