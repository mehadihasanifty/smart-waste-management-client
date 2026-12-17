import Footer from "@/components/footer";
import { HeroSection } from "@/components/home/hero-section";
import { WasteCategorySection } from "@/components/home/waste-category-section";
import { WhyChooseUsSection } from "@/components/home/why-choose-us-section";
import { HowItWorksSection } from "@/components/home/how-it-works-section";
import { RecyclingAwarenessSection } from "@/components/home/recycling-awareness-section";
import { CollectionAudienceSection } from "@/components/home/collection-audience-section";
import { PickupPreparationSection } from "@/components/home/pickup-preparation-section";

export default function Home() {
  return (
    <>
      <main id="home">
        <HeroSection />
        <WasteCategorySection />
        <WhyChooseUsSection />
        <HowItWorksSection />
        <RecyclingAwarenessSection />
        <CollectionAudienceSection />
        <PickupPreparationSection />
      </main>
      <Footer />
    </>
  );
}
