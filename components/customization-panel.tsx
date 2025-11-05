"use client"
import { Download, ArrowLeft, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

interface CustomizationOptions {
  chartType: string
  colors: string[]
  title: string
}

interface CustomizationPanelProps {
  customization: CustomizationOptions
  onCustomizationChange: (customization: CustomizationOptions) => void
  onExport: () => void
  onBack: () => void
}

export default function CustomizationPanel({
  customization,
  onCustomizationChange,
  onExport,
  onBack,
}: CustomizationPanelProps) {
  const handleTitleChange = (title: string) => {
    onCustomizationChange({ ...customization, title })
  }

  const handleColorChange = (index: number, color: string) => {
    const newColors = [...customization.colors]
    newColors[index] = color
    onCustomizationChange({ ...customization, colors: newColors })
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Settings className="h-4 w-4" />
            Customize
          </CardTitle>
          <CardDescription>Fine-tune your visualization</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium">Chart Title</label>
            <Input
              value={customization.title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Enter chart title"
              className="mt-2"
            />
          </div>

          <div>
            <label className="text-sm font-medium">Colors</label>
            <div className="mt-2 space-y-2">
              {customization.colors.map((color, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => handleColorChange(index, e.target.value)}
                    className="h-10 w-12 cursor-pointer rounded border"
                  />
                  <span className="flex items-center text-sm text-muted-foreground">Color {index + 1}</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-2">
        <Button size="lg" className="w-full" onClick={onExport}>
          <Download className="mr-2 h-4 w-4" />
          Export Chart
        </Button>
        <Button variant="outline" size="lg" className="w-full bg-transparent" onClick={onBack}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Intent
        </Button>
      </div>
    </div>
  )
}
