"use client";

import { memo, useState, useEffect } from "react";
import { LearningHeader } from "@/components/learning/LearningHeader";
import ProgressTracker from "@/components/learning/ProgressTracker";
import StudyPlanConfig from "@/components/dashboard/StudyPlan";
import StudyPlanDashboard from "@/components/dashboard/StudyTimeline";
import { SectionLoader } from "@/components/dashboard/Preloader";
import useStore from "@/store/useStore";
import { useStudyPlans, useGenerateStudyPlan } from "@/hookes/useStudyPlan";
import { useAuthCheck } from "@/hookes/useAuth";
import { useSessions } from "@/hookes/useSession";
import { useSubjects } from "@/hookes/useSubjects";
import { useLeaderboard } from "@/hookes/useMetrics";
import { useUserProgress } from "@/hookes/useMetrics";
import { useTopicsCompletion } from "@/hookes/useMetrics";

const MemoizedStudyPlanConfig = memo(StudyPlanConfig);

export default function LearningPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("all");
  const [mounted, setMounted] = useState(false);

  // Handle mounting state to prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Get userId from store
  const userId = useStore((state) => state.userId);

  // Run auth check once
  const { isLoading: authLoading } = useAuthCheck();

  // Fetch all data with TanStack Query
  const { data: subjects = [], isLoading: subjectsLoading } = useSubjects();

  const { data: userProgress = [], isLoading: progressLoading } =
    useUserProgress();

  const { data: topicsCompletion = [], isLoading: topicsLoading } =
    useTopicsCompletion();

  const { data: leaderboard = [], isLoading: leaderboardLoading } =
    useLeaderboard();

  const { data: sessions = [], isLoading: sessionsLoading } = useSessions();

  // Study plans query
  const {
    data: studyPlans = [],
    isLoading: studyPlansLoading,
    refetch: refetchStudyPlans,
  } = useStudyPlans();

  // Generate study plan mutation
  const generateStudyPlanMutation = useGenerateStudyPlan();

  const createGoals = async (config: any) => {
    generateStudyPlanMutation.mutate(config, {
      onSuccess: () => {
        console.log("Study plan generated successfully");
      },
      onError: (error) => {
        console.error("Error generating study plan:", error);
      },
    });
  };

  // Combined loading state
  const isLoading =
    authLoading ||
    subjectsLoading ||
    progressLoading ||
    topicsLoading ||
    leaderboardLoading ||
    sessionsLoading ||
    studyPlansLoading;

  // Don't render anything until mounted to prevent hydration mismatch
  if (!mounted) {
    return (
      <div className="lg:col-span-3 min-h-[400px] flex items-center justify-center">
        <SectionLoader />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="lg:col-span-3 min-h-[400px] flex items-center justify-center">
        <SectionLoader />
      </div>
    );
  }

  // This component should only render the content for lg:col-span-3
  // The layout already provides the grid structure with ProgressTracker in lg:col-span-1
  return (
    <div className="lg:col-span-3 space-y-6">
      {/* Study Plan Configuration or Dashboard */}
      {studyPlans?.length > 0 ? (
        <div className="animate-slideUp">
          <StudyPlanDashboard studyPlans={studyPlans} />
        </div>
      ) : (
        <div className="animate-fadeIn">
          <MemoizedStudyPlanConfig
            initialConfig={{
              startDate: new Date(),
              hoursPerDay: 2,
              daysPerWeek: [1, 2, 3, 4, 5],
              includeWeekends: false,
              difficultyLevel: "medium",
              preferredStudyTime: "evening",
            }}
            onSubmit={createGoals}
            isLoading={generateStudyPlanMutation.isPending}
          />
        </div>
      )}

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        
        .animate-slideUp {
          animation: slideUp 0.4s ease-out;
        }
      `}</style>
    </div>
  );
}