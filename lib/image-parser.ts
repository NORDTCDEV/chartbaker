import { generateText } from "ai"

export interface ExtractedChartData {
  labels: string[]
  values: number[]
  pattern?: "single_pie" | "multiple_pies" | "other"
  categories?: string[] // For multiple pies: the category names (e.g., regions)
  context?: string // Contextual information about the chart
}

export async function extractDataFromImage(base64Image: string): Promise<ExtractedChartData | null> {
  try {
    const { text } = await generateText({
      model: "openai/gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              image: base64Image,
            },
            {
              type: "text",
              text: `You are analyzing a pie chart image. Extract the data and identify the chart pattern with high accuracy.

Return ONLY a valid JSON object with this exact format (no markdown, no explanation):
{
  "labels": ["label1", "label2", ...],
  "values": [number1, number2, ...],
  "pattern": "single_pie" | "multiple_pies" | "other",
  "categories": ["cat1", "cat2", ...] (only if multiple_pies),
  "context": "description of what this chart shows"
}

CRITICAL RULES FOR ACCURACY:
- Extract ALL visible segments/slices with their exact values or percentages
- For percentages, convert to absolute values if possible, otherwise use the percentage number
- Read the title and legend carefully to get accurate labels
- For labels: capture the complete text shown in the chart or legend
- Values must be numbers only (no % signs)
- Ensure no segments are missed
- If values are percentages that don't sum to 100%, normalize them
- Round values to 1 decimal place if needed

PATTERN DETECTION:
* "single_pie": one pie chart visualization
* "multiple_pies": 2 or more pie charts showing the same categories
* "other": not a pie chart or different chart type

For MULTIPLE PIES specifically:
- labels should be the SHARED categories across all pies
- values should be aggregated/averaged from all pie charts
- categories should list each pie's identifier (e.g., region names, time periods)

Context should describe what the data represents (e.g., "Sales pipeline by region showing distribution of prospects, conversations, and agreements")`,
            },
          ],
        },
      ],
    })

    try {
      const parsed = JSON.parse(text)
      if (
        parsed.labels &&
        parsed.values &&
        Array.isArray(parsed.labels) &&
        Array.isArray(parsed.values) &&
        parsed.labels.length === parsed.values.length &&
        parsed.labels.length > 0
      ) {
        return {
          labels: parsed.labels,
          values: parsed.values.map((v: number | string) => {
            const num = Number(v)
            return isNaN(num) ? 0 : num
          }),
          pattern: parsed.pattern || "single_pie",
          categories: parsed.categories || undefined,
          context: parsed.context || undefined,
        }
      }
    } catch {
      console.error("Failed to parse AI response:", text)
    }

    return null
  } catch (error) {
    console.error("Error extracting data from image:", error)
    return null
  }
}
