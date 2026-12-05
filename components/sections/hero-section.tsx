"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Instagram,
  Linkedin,
  Twitter,
  Facebook,
} from "lucide-react";
import { motion } from "framer-motion";
import GradientContainer from "@/components/ui/gradient-container";
import GradientBtn, { IconGradientBtn } from "../ui/gradient-btn";
import useStore from "@/store/useStore";
import { useEffect, useState } from "react";
import CenteredModal from "../ui/CenteredModal";
import { useRouter, usePathname } from "next/navigation";

export default function HeroSection() {
  const userId = useStore((state) => state.userId);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalLoader, setModalLoader] = useState(false);
  const [tokenData, setTokenData] = useState("");
  const [warningChecks, setWarningChecks] = useState(0);

  const pathname = usePathname();

  const router = useRouter();

  const handleModalAction = () => {
    router.replace(`sign-up?t=${encodeURIComponent(tokenData)}`);
  };

  const verifyUser = async () => {
    const reference = localStorage.getItem("reference");
    console.log(reference);
    if (reference) {
      const res = await fetch("/api/paystack/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference }),
      });

      const data = await res.json();
      console.log(data, "data");
      if (res.ok && !userId) {
        setIsModalOpen(true);
        setTokenData(data.token);
      }
    }
    return;
  };

  useEffect(() => {
    verifyUser();
  }, [pathname]);

  return (
    <GradientContainer classname="relative w-full flex items-center justify-center pt-32 pb-24 md:pt-32 md:pb-32 bg-background overflow-hidden">
      <video
        autoPlay
        muted
        loop
        playsInline
        className="absolute top-0 left-0 w-full h-full object-cover opacity-5 hover:opacity-10"
      >
        <source src="/videos/bg2.mp4" type="video/mp4"></source>
      </video>
      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 animate-fade-in">
        <div className="max-w-4xl text-center mx-auto text-white">
          <motion.h1
            className="text-4xl sm:text-5xl font-extrabold mb-6"
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
          >
            Ready to Beat the JAMB Odds and Score Above 300?
          </motion.h1>
          <p className="mt-6 text-lg leading-8 text-gray-300 max-w-2xl mx-auto">
            Join the 10,000+ students who will smash their JAMB goals this year.
            Get personalized practice, the most advanced AI-powered learning,
            and expert-driven strategies—designed to push you past 300.
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-4 animate-slide-up delay-300">
            <Button
              asChild
              size="lg"
              variant="secondary"
              className="rounded-full border-2 font-bold bg-primary text-gray-300 hover:bg-tertiary hover:text-white border-primary hover:border-tertiary"
            >
              <Link href={userId ? "/dashboard" : "/demo"}>
                {userId ? "dashboard" : "Start a demo"}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>

            <GradientBtn link="/pricing" text="See Pricing" />
            <CenteredModal
              isOpen={isModalOpen}
              onClose={() => setIsModalOpen(false)}
              onAction={handleModalAction}
              title="Verify Your Payment"
              description="We noticed that you just made a payment without signup. Would you like to verify your payment now to signup?"
              actionText="Verify Now"
              cancelText="I have Signed up"
            />
          </div>
        </div>
      </div>
      <div className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-20 hidden md:flex flex-col gap-4 animate-fade-in delay-500">
        <motion.a
          href="http://linkedin.com/company/106355001/admin/dashboard/"
          initial={{ y: 50, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: 1 }}
          className="p-3 bg-gray-900/50 backdrop-blur-sm rounded-full text-white transition-colors"
        >
          <IconGradientBtn>
            <Linkedin className="h-5 w-5" />
          </IconGradientBtn>
        </motion.a>
        <motion.a
          initial={{ y: 50, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: 1.5 }}
          href="https://www.instagram.com/byd_creatives/"
          className="p-3 bg-gray-900/50 backdrop-blur-sm rounded-full text-white transition-colors"
        >
          <IconGradientBtn>
            <Instagram className="h-5 w-5" />
          </IconGradientBtn>
        </motion.a>
        <motion.a
          initial={{ y: 50, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: 2 }}
          href="https://web.facebook.com/bydcreativesteam"
          className="p-3 bg-gray-900/50 backdrop-blur-sm rounded-full text-white transition-colors"
        >
          <IconGradientBtn>
            <Facebook className="h-5 w-5" />
          </IconGradientBtn>
        </motion.a>
      </div>
    </GradientContainer>
  );
}
