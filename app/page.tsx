import FeaturedProductsSection from "@/components/FeaturedProductsSection"
import CategorySection from "@/components/CategorySection"
import HeroSection from "@/components/HeroSection"
import RecommendedProductsSection from "@/components/RecommendedProductsSection"

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <HeroSection />
      {/* Featured products first */}
      <FeaturedProductsSection />
      <CategorySection />
      <RecommendedProductsSection />
      {/* Categories after featured */}
      
    </main>
  )
}
