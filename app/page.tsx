import Categories from "@/components/Categories";
import FeaturedProducts from "@/components/dashboard/FeaturedProducts";
import Hero from "@/components/Hero";

export default function Page() {
  return (
    <div>
      <Hero></Hero>
      <FeaturedProducts />
      <Categories />
    </div>
  )
}
