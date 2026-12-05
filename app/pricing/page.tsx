import { SignUp } from "@clerk/nextjs";
import PricingPageContent from "@/components/sections/pricing-section";

export default function SignUpPage() {
  return (
    <>
      <PricingPageContent />
      <div className="max-w-7xl mx-auto px-4  sm:px-6 lg:px-8 py-16 text-center">
        <a
          href="/about-us"
          className="text-2xl underline font-bold text-white mb-4"
        >
          Join the movement
        </a>
        <p className="text-gray-400 mb-6 max-w-xl mx-auto">
          Students aren't the problem. The delivery method is. We're fixing it.
        </p>
        <div className="text-sm text-gray-600">passcbt is proudly</div>
        <div className="text-sm text-gray-600">madebylogizon © 2026</div>
      </div>
    </>
  );
}
