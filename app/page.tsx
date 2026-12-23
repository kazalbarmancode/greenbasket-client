import Categories from "@/components/Categories";
import FeaturedProducts from "@/components/dashboard/FeaturedProducts";
import Hero from "@/components/Hero";
import HowItWorks from "@/components/HowItWorks";
import SpecialOffers from "@/components/SpecialOffers";
import WhyChooseGreenBasket from "@/components/WhyChooseGreenBasket";

export default function Page() {
  return (
    <div>
      <Hero></Hero>
      <FeaturedProducts />
      <Categories />
      <SpecialOffers />
      <WhyChooseGreenBasket />
      <HowItWorks />
    </div>
  )
}
