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
  { ssr: false },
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h2 className="text-2xl font-bold text-white mb-4">
          Join the movement
        </h2>
        <p className="text-gray-400 mb-6 max-w-xl mx-auto">
          Students aren't the problem. The delivery method is. We're fixing it.
        </p>
        <div className="text-sm text-gray-600">passcbt is proudly</div>
        <div className="text-sm text-gray-600">madebylogizon © 2026</div>
      </div>
    </>
  );
}
