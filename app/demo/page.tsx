"use client";

import { useEffect, useState } from "react";
import { FiBookOpen, FiTarget, FiAward } from "react-icons/fi";
import { motion } from "framer-motion";
import { fetchWithAutoRefresh } from "@/lib/refreshClient";
import { LearningHeader } from "@/components/learning/LearningHeader";
import ProgressTracker from "@/components/learning/ProgressTracker";
import StudyPlanConfig from "@/components/dashboard/StudyPlan";
import { StudyPage } from "@/components/dashboard/StudyTimer";
import { useAuthCheck } from "@/hookes/useAuth";
import useStore from "@/store/useStore";
import { StudyDashboard } from "@/components/learning/StudyPlanOverview";
import { useStudyPlans } from "@/hookes/useStudyPlan";
import { ExamResultsDashboard } from "@/components/dashboard/ExamsOverview";
import { fetchUserSubjects } from "@/lib/requests";
import { useRouter } from "next/navigation";

export default function LearningPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("all");
  const [userProgress, setUserProgress] = useState([]);
  const [topicsCompletion, setTopicsCompletion] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [sessions, setSessions] = useState([]);
  type Subject = { code: string; [key: string]: any };
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(false);
  const [userID, setUserId] = useState("");

  const { isLoading: authLoading } = useAuthCheck();
  const userId = useStore((state) => state.userId);
  const [isClient, setIsClient] = useState(false);

  const router = useRouter();

  const {
    data: studyPlans = [],
    isLoading: studyPlansLoading,
    refetch: refetchStudyPlans,
  } = useStudyPlans();


 

  return (
    <div className="p-6 space-y-6">
      {/* <LearningHeader loading={loading ?? false} /> */}
      <StudyPage userId={userId} />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Content */}
        <motion.div
          className="lg:col-span-3"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <div className="space-y-6">
            {/* Hero Section */}
            <motion.div
              className="rounded-3xl p-8 relative overflow-hidden"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                background: "linear-gradient(135deg, #0C0F15 0%, #171A20 100%)",
                border: "1px solid rgba(62, 106, 225, 0.3)",
              }}
            >
              {/* Animated background elements */}
              <div className="absolute inset-0 overflow-hidden">
                {[...Array(3)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute rounded-full"
                    style={{
                      width: `${200 + i * 100}px`,
                      height: `${200 + i * 100}px`,
                      background: `radial-gradient(circle, rgba(62, 106, 225, 0.1) 0%, transparent 70%)`,
                      top: `${-50 + i * 80}px`,
                      right: `${-50 + i * 60}px`,
                    }}
                    animate={{
                      y: [0, 20, 0],
                      x: [0, 15, 0],
                    }}
                    transition={{
                      duration: 4,
                      repeat: Infinity,
                      delay: i * 0.5,
                    }}
                  />
                ))}
              </div>

              <div className="relative z-10">
                <div className="flex items-center mb-4">
                  <FiBookOpen
                    className="text-3xl mr-3"
                    style={{ color: "#3E6AE1" }}
                  />
                  <h1
                    className="text-4xl font-bold bg-clip-text text-transparent"
                    style={{
                      backgroundImage:
                        "linear-gradient(90deg, #3E6AE1, #667EEA)",
                    }}
                  >
                    Smart Learning Hub
                  </h1>
                </div>
                <p className="text-xl opacity-80 max-w-2xl">
                  Interactive lessons designed for modern learners. Read less,
                  understand more.
                </p>

                <div className="flex items-center space-x-6 mt-6">
                  <div className="flex items-center">
                    <FiTarget className="mr-2" style={{ color: "#10B981" }} />
                    <span>Personalized Path</span>
                  </div>
                  <div className="flex items-center">
                    <FiAward className="mr-2" style={{ color: "#FFD700" }} />
                    <span>Gamified Progress</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          <div className="space-y-6 my-8">
            <StudyDashboard studyPlans={studyPlans} />
          </div>
          <div className="space-y-6 my-8">
            <ExamResultsDashboard userId={userId} />
          </div>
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
