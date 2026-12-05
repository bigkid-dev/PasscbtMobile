"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

interface PagePreloaderProps {
  loading?: boolean;
  message?: string;
}

export default function PagePreloader({
  loading = true,
  message = "Loading",
}: PagePreloaderProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [dots, setDots] = useState("");

  useEffect(() => {
    if (!loading) {
      const timer = setTimeout(() => {
        setIsVisible(false);
      }, 500);
      return () => clearTimeout(timer);
    }
    setIsVisible(true);
  }, [loading]);

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? "" : prev + "."));
    }, 300);
    return () => clearInterval(interval);
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <div className="fixed inset-0 z-50 bg-black">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative">
              <motion.div
                className="w-24 h-24"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.2 }}
                transition={{ duration: 0.3 }}
              >
                <motion.div
                  className="absolute left-1/2 top-0 w-1 h-12 -translate-x-1/2 bg-gradient-to-b from-blue-500 to-blue-300 rounded-full"
                  animate={{
                    height: ["12px", "48px", "12px"],
                  }}
                  transition={{
                    duration: 1.2,
                    repeat: Infinity,
                  }}
                />

                <motion.div
                  className="absolute top-12 left-1/2 w-16 h-1 -translate-x-1/2 bg-gradient-to-r from-blue-500 to-blue-300 rounded-full"
                  animate={{
                    width: ["16px", "64px", "16px"],
                  }}
                  transition={{
                    duration: 1.2,
                    repeat: Infinity,
                    delay: 0.3,
                  }}
                />
              </motion.div>

              <motion.div
                className="absolute -inset-4 rounded-full border border-blue-500/10"
                animate={{
                  scale: [1, 1.3, 1],
                  opacity: [0.3, 0, 0.3],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                }}
              />
            </div>
          </div>

          <div className="absolute bottom-32 left-0 right-0">
            <motion.div
              className="text-center text-gray-400 text-sm font-light tracking-wider"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              {message}
              <span className="inline-block w-12 text-left">{dots}</span>
            </motion.div>
          </div>

          <div className="absolute bottom-24 left-0 right-0">
            <div className="w-48 h-px bg-gradient-to-r from-transparent via-blue-500/30 to-transparent mx-auto">
              <motion.div
                className="h-full w-16 bg-gradient-to-r from-blue-500 to-blue-300"
                animate={{
                  x: ["0%", "100%"],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            </div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}

interface SectionLoaderProps {
  loading?: boolean;
  size?: "sm" | "md" | "lg";
  color?: string;
}

export function SectionLoader({
  loading = true,
  size = "md",
  color = "#3E6AE1",
}: SectionLoaderProps) {
  if (!loading) return null;

  const sizeMap = {
    sm: "w-5 h-5",
    md: "w-8 h-8",
    lg: "w-12 h-12",
  };

  const loaderSize = sizeMap[size];

  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="relative">
        <motion.div
          className={`${loaderSize} rounded-full`}
          style={{
            border: `2px solid ${color}20`,
          }}
          animate={{ rotate: 360 }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "linear",
          }}
        />

        <motion.div
          className={`absolute inset-0 ${loaderSize} rounded-full border-2 border-transparent border-t-2`}
          style={{ borderTopColor: color }}
          animate={{ rotate: 360 }}
          transition={{
            duration: 1,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      </div>
    </div>
  );
}
