"use client";

import HeroSection from "@/components/sections/hero-section";
import WhyChooseUsSection from "@/components/sections/why-choose-us-section";
import TestimonialsSection from "@/components/sections/testimonials-section";
import StatsSection from "@/components/sections/stats-section";
import IntroSection from "@/components/sections/intro-section";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import Header from "@/components/sections/Header";
import WhyChooseUs from "@/components/sections/WhyChooseUs";
import JambResultsBreakdown from "@/components/sections/JambResultBreakDown";
import PricingPageContent from "@/components/sections/pricing-section";

const LogoCarousel = dynamic(
  () => import("@/components/sections/logo-carousel"),
  { ssr: false }
);

export default function Home() {
  return (
    <>
      <HeroSection />
      <IntroSection />
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.2 }}
      >
        <WhyChooseUsSection />
      </motion.div>

      <JambResultsBreakdown />

      {/* <TestimonialsSection /> */}
      <PricingPageContent />

      <StatsSection />
    </>
  );
}
