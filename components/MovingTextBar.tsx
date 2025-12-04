"use client"

import { useState, useEffect } from "react"
import { getSettings } from "@/lib/api"

export default function MovingTextBar() {
  const [text, setText] = useState("Welcome to Ree - Your favorite e-commerce store!")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const settings = await getSettings()
        if (settings?.movingText) {
          setText(settings.movingText)
        }
      } catch (error) {
        console.error("Failed to fetch settings:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchSettings()

    const interval = setInterval(fetchSettings, 5000)
    return () => clearInterval(interval)
  }, [])

  if (loading) {
    return (
      <div className="bg-gray-300 dark:bg-gray-700 bg-opacity-50 dark:bg-opacity-50 py-3 overflow-hidden">
        <div className="animate-pulse h-6"></div>
      </div>
    )
  }

  return (
    <div className="bg-gray-300 dark:bg-black bg-opacity-50 py-3 overflow-hidden">
      <div className="flex whitespace-nowrap animate-marquee-rtl">
        <span className="inline-block px-8 text-sm font-medium text-gray-800 dark:text-gray-200">{text}</span>
        <span className="inline-block px-8 text-sm font-medium text-gray-800 dark:text-gray-200">{text}</span>
        <span className="inline-block px-8 text-sm font-medium text-gray-800 dark:text-gray-200">{text}</span>
      </div>
      <style jsx>{`
        @keyframes marquee-rtl {
          0% {
            transform: translateX(100%);
          }
          100% {
            transform: translateX(-200%);
          }
        }
        .animate-marquee-rtl {
          animation: marquee-rtl 40s linear infinite;
        }
      `}</style>
    </div>
  )
}
