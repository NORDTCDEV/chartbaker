"use client"

import { useEffect, useState } from "react"
import { PieChart, RotateCw } from "lucide-react"

export default function BakingCountdown() {
  const [count, setCount] = useState(3)

  useEffect(() => {
    if (count <= 0) return

    const timer = setTimeout(() => {
      setCount(count - 1)
    }, 1000)

    return () => clearTimeout(timer)
  }, [count])

  return (
    <div className="flex h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-950 dark:to-slate-900">
      <div className="flex flex-col items-center justify-center gap-8">
        {/* Animated Pie Chart Icon with rotating slices */}
        <div className="relative h-32 w-32">
          <div
            className="absolute inset-0 rounded-full border-8 border-transparent border-t-orange-400 border-r-red-500 border-b-yellow-400 border-l-blue-500"
            style={{
              animation: "spin 2s linear infinite",
            }}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex gap-1">
              <PieChart className="h-12 w-12 text-blue-500 animate-bounce" style={{ animationDelay: "0s" }} />
              <RotateCw className="h-8 w-8 text-orange-400" style={{ animation: "spin 1.5s linear infinite" }} />
            </div>
          </div>
        </div>

        {/* Message with pie emoji */}
        <div className="text-center">
          <h2 className="mb-2 text-3xl font-bold text-foreground">🥧 Bake the pie... 🥧</h2>
          <p className="text-lg text-muted-foreground">Transforming your chart in seconds</p>
        </div>

        <div className="flex gap-3">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className={`flex h-12 w-12 items-center justify-center rounded-full border-2 font-bold text-lg transition-all duration-300 ${
                i < 3 - count
                  ? "border-orange-500 bg-orange-500 text-white"
                  : "border-gray-300 text-gray-400 dark:border-gray-600 dark:text-gray-500"
              }`}
            >
              🥧
            </div>
          ))}
        </div>

        <div className="text-6xl font-bold text-orange-500">{count}</div>

        <style jsx>{`
          @keyframes spin {
            from {
              transform: rotate(0deg);
            }
            to {
              transform: rotate(360deg);
            }
          }
        `}</style>
      </div>
    </div>
  )
}
