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
    <div className="p-6 space-y-6">
      {/* <LearningHeader loading={false} /> */}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Content */}
        <motion.div
          className="lg:col-span-3"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          {children}
        </motion.div>

        {/* Side Progress */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          <ProgressTracker />
        </motion.div>
      </div>
    </div>
  );
}
