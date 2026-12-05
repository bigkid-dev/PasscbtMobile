"use client";

import { LearningHeader } from "@/components/learning/LearningHeader";
import ProgressTracker from "@/components/learning/ProgressTracker";
import { motion } from "framer-motion";
import useStore from "@/store/useStore";
import dynamic from "next/dynamic";

interface LearningLayoutProps {
  children: React.ReactNode;
}

export default function LearningLayout({ children }: LearningLayoutProps) {
  const userId = useStore((state) => state.userId);

  return (
    <motion.div
      className="lg:col-span-3"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
    >
      {children}
    </motion.div>
  );
}
