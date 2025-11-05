"use client"

import { useState } from "react"
import { BarChart3 } from "lucide-react"
import UploadAndVerify from "@/components/upload-and-verify"
import PurposeSelector from "@/components/purpose-selector"
import ResultsPage from "@/components/results-page"
import BakingCountdown from "@/components/baking-countdown"

type Purpose = "business" | "earnings" | "general" | "comparison" | null

interface ChartData {
  labels: string[]
  values: number[]
}

export default function Home() {
  const [data, setData] = useState<ChartData | null>(null)
  const [uploadedImage, setUploadedImage] = useState<string | null>(null)
  const [selectedPurpose, setSelectedPurpose] = useState<Purpose>(null)
  const [customization, setCustomization] = useState({
    chartType: "bar",
    colors: ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"],
    title: "Data Visualization",
  })
  const [step, setStep] = useState<"upload" | "purpose" | "results">("upload")
  const [isProcessing, setIsProcessing] = useState(false)
  const [isCountingDown, setIsCountingDown] = useState(false)

  const handleUploadConfirm = (newData: ChartData, imageUrl: string) => {
    setIsProcessing(true)
    setTimeout(() => {
      setData(newData)
      setUploadedImage(imageUrl)
      setStep("purpose")
      setIsProcessing(false)
    }, 800)
  }

  const handlePurposeSelect = (purpose: Purpose) => {
    setIsCountingDown(true)
    setSelectedPurpose(purpose)

    setTimeout(() => {
      setIsCountingDown(false)
      setStep("results")
    }, 5000)
  }

  const handleBack = () => {
    if (step === "purpose") {
      setStep("upload")
    } else if (step === "results") {
      setStep("upload")
      setData(null)
      setSelectedPurpose(null)
      setUploadedImage(null)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-950 dark:to-slate-900">
      {isCountingDown && <BakingCountdown />}
      {!isCountingDown && (
        <>
          <header className="border-b bg-white/80 backdrop-blur-sm dark:bg-slate-950/80">
            <div className="mx-auto max-w-6xl px-4 py-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 p-2">
                    <BarChart3 className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-foreground">SMART PIE</h1>
                    <p className="text-sm text-muted-foreground">AI PieChart Conversion</p>
                  </div>
                </div>
                <div className="text-sm text-muted-foreground">
                  Step {step === "upload" ? "1" : step === "purpose" ? "2" : "3"} of 3
                </div>
              </div>
            </div>
          </header>

          <main className="mx-auto max-w-6xl px-4 py-8">
            {step === "upload" && <UploadAndVerify onConfirm={handleUploadConfirm} isProcessing={isProcessing} />}

            {step === "purpose" && data && (
              <PurposeSelector onPurposeSelect={handlePurposeSelect} onBack={handleBack} />
            )}

            {step === "results" && data && selectedPurpose && (
              <ResultsPage
                originalImage={uploadedImage || undefined}
                data={data}
                intent={selectedPurpose}
                customization={customization}
                onBack={handleBack}
              />
            )}
          </main>
        </>
      )}
    </div>
  )
}
