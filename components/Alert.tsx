"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle, AlertCircle, Info } from "lucide-react";

export type AlertType = "success" | "error" | "warning" | "info";

interface AlertProps {
  id: number;
  type: AlertType;
  message: string;
  duration?: number;
  onClose: (id: number) => void;
}

export const Alert: React.FC<AlertProps> = ({ id, type, message, duration = 5000, onClose }) => {
  const [progress, setProgress] = useState(100);

  const typeConfig = {
    success: {
      icon: <CheckCircle className="w-5 h-5" />,
      bg: "bg-[#007F73]/10",
      border: "border-l-[#007F73]",
      text: "text-[#007F73]",
    },
    error: {
      icon: <AlertCircle className="w-5 h-5" />,
      bg: "bg-red-500/10",
      border: "border-l-red-500",
      text: "text-red-500",
    },
    warning: {
      icon: <AlertCircle className="w-5 h-5" />,
      bg: "bg-yellow-500/10",
      border: "border-l-yellow-500",
      text: "text-yellow-500",
    },
    info: {
      icon: <Info className="w-5 h-5" />,
      bg: "bg-blue-500/10",
      border: "border-l-blue-500",
      text: "text-blue-500",
    },
  };

  const config = typeConfig[type];

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev <= 0) {
          onClose(id);
          return 0;
        }
        return prev - 100 / (duration / 50);
      });
    }, 50);

    return () => clearInterval(interval);
  }, [id, duration, onClose]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 100 }}
      className="w-full max-w-md"
    >
      <div className={`fixed top-10 left-0 right-0 z-50 rounded-r-lg ${config.bg} border-l-4 ${config.border} shadow-lg`}>
        <div className="p-4">
          <div className="flex items-start">
            <div className={`flex-shrink-0 ${config.text}`}>
              {config.icon}
            </div>
            <div className="ml-3 flex-1">
              <p className="text-sm text-white">{message}</p>
            </div>
            <button
              onClick={() => onClose(id)}
              className="ml-3 flex-shrink-0 text-white/50 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20 overflow-hidden">
          <motion.div
            className={`h-full ${config.border}`}
            initial={{ width: "100%" }}
            animate={{ width: `${progress}%` }}
            transition={{ ease: "linear" }}
          />
        </div>
      </div>
    </motion.div>
  );
};