import { FeaturedStock } from "@/components/home/FeaturedStock";
import { FinalCta } from "@/components/home/FinalCta";
import { Hero } from "@/components/home/Hero";
import { Services } from "@/components/home/Services";

export default function Home() {
  return (
    <>
      <Hero />
      <Services />
      <FeaturedStock />
      <FinalCta />
    </>
  );
}
