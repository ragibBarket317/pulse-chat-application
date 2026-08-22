import { Hero } from "@/components/marketing/hero";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { FeatureGrid } from "@/components/marketing/feature-grid";
import { ClosingCta, SiteFooter } from "@/components/marketing/closing-cta";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-ink-950">
      <Hero />
      <HowItWorks />
      <FeatureGrid />
      <ClosingCta />
      <SiteFooter />
    </main>
  );
}
