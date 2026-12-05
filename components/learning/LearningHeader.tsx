"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FiTrendingUp, FiTarget, FiAward } from "react-icons/fi";
import { useUserStats } from "@/hookes/useStats";
import { StudyPage } from "../dashboard/StudyTimer";
import useStore from "@/store/useStore";

interface learningProps {
  createGoals?: () => void;
  loading?: boolean;
  userId?: string;
}

export function LearningHeader({ loading }: learningProps) {
  const userID = useStore((state) => state.userId);
  const {
    topicsCompleted,
    formattedAverageScore,
    formattedStudyTime,
    formattedCompletionRate,
  } = useUserStats(userID ?? "");
  const [visible, setVisible] = useState(false);

  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return null;
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-8"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Learning Hub</h1>
          <p className="text-gray-400 mt-2">
            Interactive courses designed for modern learners
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <motion.button
            onClick={() => setVisible(!visible)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-4 py-2 rounded-lg flex items-center gap-2"
            style={{
              backgroundColor: "rgba(62, 106, 225, 0.1)",
              border: "1px solid rgba(62, 106, 225, 0.3)",
              color: "#3E6AE1",
            }}
          >
            <FiTarget className={loading ? `animate-spin` : ""} size={16} />
            <span>{"Set Goal"}</span>
          </motion.button>

          {/* <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-4 py-2 rounded-lg flex items-center gap-2"
            style={{
              backgroundColor: "rgba(16, 185, 129, 0.1)",
              border: "1px solid rgba(16, 185, 129, 0.3)",
              color: "#10B981",
            }}
          >
            <FiTrendingUp size={16} />
            <span>Progress</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-4 py-2 rounded-lg flex items-center gap-2"
            style={{
              backgroundColor: "rgba(255, 77, 77, 0.1)",
              border: "1px solid rgba(255, 77, 77, 0.3)",
              color: "#FF4D4D",
            }}
          >
            <FiAward size={16} />
            <span>Achievements</span>
          </motion.button> */}
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="p-4 rounded-xl"
          style={{
            backgroundColor: "rgba(62, 106, 225, 0.1)",
            border: "1px solid rgba(62, 106, 225, 0.2)",
          }}
        >
          <div className="text-2xl font-bold" style={{ color: "#3E6AE1" }}>
            {topicsCompleted}
          </div>
          <div className="text-sm opacity-80">Topics Completed</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="p-4 rounded-xl"
          style={{
            backgroundColor: "rgba(16, 185, 129, 0.1)",
            border: "1px solid rgba(16, 185, 129, 0.2)",
          }}
        >
          <div className="text-2xl font-bold" style={{ color: "#10B981" }}>
            {formattedAverageScore}
          </div>
          <div className="text-sm opacity-80">Average Score</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="p-4 rounded-xl"
          style={{
            backgroundColor: "rgba(255, 77, 77, 0.1)",
            border: "1px solid rgba(255, 77, 77, 0.2)",
          }}
        >
          <div className="text-2xl font-bold" style={{ color: "#FF4D4D" }}>
            {formattedStudyTime}
          </div>
          <div className="text-sm opacity-80">Study Time</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="p-4 rounded-xl"
          style={{
            backgroundColor: "rgba(139, 92, 246, 0.1)",
            border: "1px solid rgba(139, 92, 246, 0.2)",
          }}
        >
          <div className="text-2xl font-bold" style={{ color: "#8B5CF6" }}>
            {formattedCompletionRate}
          </div>
          <div className="text-sm opacity-80">Completion Rate</div>
        </motion.div>
      </div>

      <StudyPage userId={userID} visible={visible} />
    </motion.div>
  );
}
