"use client"

import { useEffect, useState, useMemo } from "react"
import Image from "next/image"
import { getCarouselSlides } from "@/lib/api"
import type { CarouselSlide } from "@/lib/types"

export default function HeroSection() {
  const [slides, setSlides] = useState<CarouselSlide[]>([])
  const [index, setIndex] = useState(0)
  const hasSlides = slides.length > 0

  // Load slides
  useEffect(() => {
    const load = async () => {
      try {
        const data = await getCarouselSlides(true)
        setSlides(Array.isArray(data) ? data : [])
      } catch (e) {
        console.warn("Carousel load failed:", e)
      }
    }
    load()
  }, [])

  // Auto-slide
  useEffect(() => {
    if (!hasSlides) return
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length)
    }, 4500)
    return () => clearInterval(id)
  }, [hasSlides, slides.length])

  const current = useMemo(() => (hasSlides ? slides[index] : null), [hasSlides, slides, index])

  if (!hasSlides) {
    return (
      <section className="relative w-full h-[40vh] sm:h-[55vh] md:h-[65vh] rounded-xl overflow-hidden bg-black">
        <Image
          src="/images/hero-background.png"
          alt="Hero"
          fill
          className="object-cover"
          priority
        />
      </section>
    )
  }

  return (
    <section className="relative w-full h-[40vh] sm:h-[55vh] md:h-[65vh] rounded-xl overflow-hidden">
      <div className="relative w-full h-full">

        {/* SLIDE IMAGE */}
        {slides.map((slide, i) => (
          <Image
            key={slide._id}
            src={slide.image || "/placeholder.svg"}
            alt={slide.title || ""}
            fill
            priority={i === index}
            className={`
              object-cover transition-opacity duration-700 ease-in-out
              ${i === index ? "opacity-100" : "opacity-0"}
            `}
          />
        ))}

        {/* CLICKABLE FULL AREA */}
        <a
          href={`/carousel/${current?._id}`}
          className="absolute inset-0 z-20"
        />
      </div>
    </section>
  )
}
