"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Upload, Loader2, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { extractDataFromImage } from "@/lib/image-parser"

interface ImageUploadSectionProps {
  onUpload: (data: { labels: string[]; values: number[] }, imageUrl: string) => void
  isProcessing: boolean
}

export default function ImageUploadSection({ onUpload, isProcessing }: ImageUploadSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [uploadMode, setUploadMode] = useState<"image" | "manual">("image")

  const handleFileSelect = async (file: File) => {
    setError(null)

    // Validate file
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file (PNG, JPG, etc.)")
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be less than 5MB")
      return
    }

    try {
      // Convert to base64
      const reader = new FileReader()
      reader.onload = async (e) => {
        const base64String = e.target?.result as string
        setSelectedImage(base64String)

        // Extract data from image
        const extractedData = await extractDataFromImage(base64String)

        if (extractedData) {
          onUpload(extractedData, base64String)
        } else {
          setError("Could not extract data from image. Please try another image or enter data manually.")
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

  const [manualLabels, setManualLabels] = useState(["Category A", "Category B", "Category C", "Category D"])
  const [manualValues, setManualValues] = useState(["30", "25", "25", "20"])

  const handleManualSubmit = () => {
    const validValues = manualValues.every((v) => !isNaN(Number.parseFloat(v)) && v.trim() !== "")
    if (validValues && manualLabels.length > 0) {
      onUpload(
        {
          labels: manualLabels,
          values: manualValues.map((v) => Number.parseFloat(v)),
        },
        "",
      )
    }
  }

  return (
    <div className="space-y-6">
      {/* Mode selector */}
      <Card>
        <CardHeader>
          <CardTitle>How would you like to proceed?</CardTitle>
          <CardDescription>Upload a pie chart image or enter data manually</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            <Button
              variant={uploadMode === "image" ? "default" : "outline"}
              onClick={() => {
                setUploadMode("image")
                setError(null)
              }}
            >
              Upload Pie Chart Image
            </Button>
            <Button
              variant={uploadMode === "manual" ? "default" : "outline"}
              onClick={() => {
                setUploadMode("manual")
                setError(null)
              }}
            >
              Enter Data Manually
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Image upload mode */}
      {uploadMode === "image" && (
        <Card>
          <CardHeader>
            <CardTitle>Upload Pie Chart</CardTitle>
            <CardDescription>
              Upload a screenshot or image of your pie chart. We'll extract the data automatically.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isProcessing && (
              <div className="rounded-lg border-2 border-blue-300 bg-blue-50 p-8 text-center dark:bg-slate-800 dark:border-blue-600">
                <Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-600" />
                <p className="mt-3 text-sm font-medium text-foreground">Extracting data from image...</p>
                <p className="mt-1 text-xs text-muted-foreground">This may take a moment</p>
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
                  <p className="mt-3 text-sm font-medium text-foreground">Drag and drop your image here</p>
                  <p className="text-xs text-muted-foreground">or click to browse</p>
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
                    Select Image
                  </Button>
                </div>

                {error && (
                  <div className="flex gap-3 rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-900/20">
                    <AlertCircle className="h-5 w-5 flex-shrink-0 text-red-600" />
                    <div>
                      <p className="font-medium text-red-900 dark:text-red-100">{error}</p>
                      <p className="mt-1 text-sm text-red-800 dark:text-red-200">
                        Try uploading a clearer image or use manual entry.
                      </p>
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Manual entry mode */}
      {uploadMode === "manual" && (
        <Card>
          <CardHeader>
            <CardTitle>Enter Data Manually</CardTitle>
            <CardDescription>Add labels and values for your pie chart</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              {manualLabels.map((label, index) => (
                <div key={index} className="grid grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Label"
                    value={label}
                    onChange={(e) => {
                      const newLabels = [...manualLabels]
                      newLabels[index] = e.target.value
                      setManualLabels(newLabels)
                    }}
                    className="col-span-2 rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Value"
                    value={manualValues[index]}
                    onChange={(e) => {
                      const newValues = [...manualValues]
                      newValues[index] = e.target.value
                      setManualValues(newValues)
                    }}
                    className="rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
              ))}
            </div>

            <Button
              variant="outline"
              onClick={() => {
                setManualLabels([...manualLabels, `Category ${manualLabels.length + 1}`])
                setManualValues([...manualValues, "0"])
              }}
              className="w-full"
            >
              + Add Category
            </Button>

            <Button onClick={handleManualSubmit} size="lg" className="w-full">
              Continue with Data
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
