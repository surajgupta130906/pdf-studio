import { HeroSection } from "@/components/home/HeroSection";
import { ToolGrid } from "@/components/home/ToolGrid";
import { PrivacySection } from "@/components/home/PrivacySection";
import { HowItWorks } from "@/components/home/HowItWorks";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <ToolGrid />
      <PrivacySection />
      <HowItWorks />
    </>
  );
}
