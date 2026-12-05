"use client";

import  { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FiCheckCircle, FiClock, FiTarget, FiTrendingUp } from "react-icons/fi";
import { fetchWithAutoRefresh } from "@/lib/refreshClient";
import { useSubjectData } from "@/hookes/useSubjectsData";
import useStore from "@/store/useStore";

export interface DashboardData {
  subjects: SubjectSummary[];
  recentActivity: RecentActivity[];
}

// Subject Summary Interface
export interface SubjectSummary {
  name: string;
  completionPercentage: number;
  totalTopics: number;
  completedTopics: number;
}

// Recent Activity Interface
export interface RecentActivity {
  title: string;
  timeAgo: string;
  score?: number; // Optional because not all activities might have scores
  subject: string;
  lastViewed: string; // ISO date string
}



// Update courseType to match your API response structure
interface courseType {
  name: string;
  code: string;
  color: string;
  progress: number;
  topics: number;
  icon?: string;
}

export default function ProgressTracker() {
  const [courses, setCourses] = useState<courseType[] | null>(null);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  
  // You might want to get this from auth context
  const userId = useStore((state) => state.userId);
  const { data: subjectData, loading: subjectsLoading, error: subjectsError } = useSubjectData(userId);

  // Update dashboard data when subject data changes
  useEffect(() => {
    if (subjectData) {
      setDashboardData(subjectData);
    }
  }, [subjectData]);

  // Fetch user courses
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetchWithAutoRefresh("/api/witty-auth/check", {
          credentials: "include",
        });
        if (res.ok) {
          const resData = await res.json();
          const userId = resData.userId;
          const getUserId = await fetch(`/api/users/info/${userId}`);
          if (getUserId.ok) {
            const response = await getUserId.json();
            setCourses(response.data);
          }
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };
    fetchData();
  }, []);

  // Transform dashboard data to match your existing structure or use directly
  const recentActivity: RecentActivity[] = dashboardData?.recentActivity || [
    // Fallback mock data
    { title: "Quantum Mechanics Quiz", timeAgo: "2 hours ago", score: 92, subject: "Physics", lastViewed: new Date().toISOString() },
    { title: "Organic Chemistry Reading", timeAgo: "5 hours ago", score: 85, subject: "Chemistry", lastViewed: new Date().toISOString() },
    { title: "Calculus Practice", timeAgo: "1 day ago", score: 88, subject: "Mathematics", lastViewed: new Date().toISOString() },
    { title: "Cell Biology Notes", timeAgo: "2 days ago", score: 90, subject: "Biology", lastViewed: new Date().toISOString() },
  ];

  // Calculate overall progress from subjects data
  const overallProgress = dashboardData?.subjects?.length 
    ? Math.round(
        dashboardData.subjects.reduce((acc, sub) => acc + sub.completionPercentage, 0) / 
        dashboardData.subjects.length
      )
    : 75;

  // Calculate total topics completed today (example - you might want to calculate this from actual data)
  const totalTopicsCompleted = dashboardData?.subjects?.reduce(
    (acc, sub) => acc + sub.completedTopics, 
    0
  ) || 0;

  // Calculate total topics
  const totalTopics = dashboardData?.subjects?.reduce(
    (acc, sub) => acc + sub.totalTopics, 
    0
  ) || 0;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-6"
    >
      {/* Loading State */}
      {subjectsLoading && (
        <div className="p-5 rounded-2xl bg-white/5 animate-pulse">
          <div className="h-20 bg-white/10 rounded"></div>
        </div>
      )}

      {/* Error State */}
      {subjectsError && (
        <div className="p-5 rounded-2xl bg-red-500/10 border border-red-500/20">
          <p className="text-red-400 text-sm">Error loading dashboard data</p>
        </div>
      )}

      {/* Daily Goal */}
      <div
        className="p-5 rounded-2xl"
        style={{
          background:
            "linear-gradient(135deg, rgba(62, 106, 225, 0.1), rgba(102, 126, 234, 0.05))",
          border: "1px solid rgba(62, 106, 225, 0.2)",
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <FiTarget className="mr-2" style={{ color: "#3E6AE1" }} />
            <h3 className="font-semibold">Daily Goal</h3>
          </div>
          <span className="text-sm opacity-70">{overallProgress}%</span>
        </div>

        {/* Progress Bar */}
        <div className="h-2 rounded-full bg-white bg-opacity-10 overflow-hidden mb-3">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${overallProgress}%` }}
            transition={{ duration: 1, delay: 0.2 }}
            className="h-full rounded-full"
            style={{ background: "linear-gradient(90deg, #3E6AE1, #667EEA)" }}
          />
        </div>

        <div className="flex justify-between text-sm">
          <span>{totalTopicsCompleted}/{totalTopics} topics</span>
          <span>45/60 min</span>
        </div>
      </div>

      {/* Course Progress - Using dashboardData */}
      {dashboardData?.subjects && dashboardData.subjects.length > 0 && (
        <div
          className="p-5 rounded-2xl"
          style={{
            backgroundColor: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <div className="flex items-center mb-4">
            <FiTrendingUp className="mr-2" style={{ color: "#10B981" }} />
            <h3 className="font-semibold">Course Progress</h3>
          </div>

          <div className="space-y-4">
            {dashboardData.subjects.map((subject: SubjectSummary, index: number) => (
              <motion.div
                key={subject.name}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="space-y-2"
              >
                <div className="flex justify-between text-sm">
                  <span>{subject.name}</span>
                  <span>{subject.completionPercentage}%</span>
                </div>

                <div className="h-1.5 rounded-full bg-white bg-opacity-10 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${subject.completionPercentage}%` }}
                    transition={{ duration: 1, delay: index * 0.1 + 0.3 }}
                    className="h-full rounded-full"
                    style={{ 
                      backgroundColor: getSubjectColor(subject.name) 
                    }}
                  />
                </div>

                <div className="text-xs opacity-70 flex justify-between">
                  <span>{subject.totalTopics} topics</span>
                  <span>
                    {subject.completedTopics} completed
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Fallback to courses data if dashboardData is not available */}
      {(!dashboardData?.subjects || dashboardData.subjects.length === 0) && courses && (
        <div
          className="p-5 rounded-2xl"
          style={{
            backgroundColor: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <div className="flex items-center mb-4">
            <FiTrendingUp className="mr-2" style={{ color: "#10B981" }} />
            <h3 className="font-semibold">Course Progress</h3>
          </div>

          <div className="space-y-4">
            {courses.map((course, index) => (
              <motion.div
                key={course.name}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="space-y-2"
              >
                <div className="flex justify-between text-sm">
                  <span>{course.name}</span>
                  <span>{course.progress}%</span>
                </div>

                <div className="h-1.5 rounded-full bg-white bg-opacity-10 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${course.progress}%` }}
                    transition={{ duration: 1, delay: index * 0.1 + 0.3 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: course.color }}
                  />
                </div>

                <div className="text-xs opacity-70 flex justify-between">
                  <span>{course.topics} topics</span>
                  <span>
                    {Math.round(course.topics * (course.progress / 100))} completed
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div
        className="p-5 rounded-2xl"
        style={{
          backgroundColor: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        <div className="flex items-center mb-4">
          <FiClock className="mr-2" style={{ color: "#FFD700" }} />
          <h3 className="font-semibold">Recent Activity</h3>
        </div>

        <div className="space-y-4">
          {recentActivity.map((activity: RecentActivity, index: number) => (
            <motion.div
              key={`${activity.title}-${index}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex items-center p-3 rounded-lg hover:bg-white hover:bg-opacity-5 transition-colors cursor-pointer"
            >
              <div className="mr-3">
                <FiCheckCircle style={{ color: "#10B981" }} />
              </div>
              <div className="flex-1">
                <div className="font-medium text-sm">{activity.title}</div>
                <div className="text-xs opacity-70">{activity.timeAgo}</div>
                <div className="text-xs opacity-50">{activity.subject}</div>
              </div>
              {activity.score && (
                <div className="text-right">
                  <div className="font-semibold" style={{ color: "#10B981" }}>
                    {activity.score}%
                  </div>
                  <div className="text-xs opacity-70">Score</div>
                </div>
              )}
            </motion.div>
          ))}
        </div>

        <button className="w-full mt-4 py-2 text-sm rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors">
          View All Activity →
        </button>
      </div>

      {/* Streak */}
      <div
        className="p-5 rounded-2xl text-center"
        style={{
          background:
            "linear-gradient(135deg, rgba(255, 77, 77, 0.1), rgba(255, 107, 107, 0.05))",
          border: "1px solid rgba(255, 77, 77, 0.2)",
        }}
      >
        <div className="text-4xl mb-2">🔥</div>
        <h3 className="font-bold text-lg">Continue your Streak</h3>
        <p className="text-sm opacity-80 mt-1">
          Keep going! few more days for bonus XP
        </p>

        <div className="flex justify-center space-x-1 mt-4">
          {[true, true, true, true, true, true, true].map((active, index) => (
            <div
              key={index}
              className={`w-2 h-8 rounded-full transition-all ${active ? "animate-pulse" : ""}`}
              style={{
                backgroundColor: active ? "#FF4D4D" : "rgba(255,255,255,0.1)",
                opacity: active ? 1 : 0.3,
                animationDelay: `${index * 0.1}s`,
              }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// Helper function to get consistent colors for subjects
function getSubjectColor(subjectName: string): string {
  const colorMap: Record<string, string> = {
    'Physics': '#3E6AE1',
    'Mathematics': '#FF4D4D',
    'Chemistry': '#10B981',
    'Biology': '#8B5CF6',
    'Christian Religious Studies': '#F59E0B',
    'English': '#EC4899',
    'History': '#6366F1',
    'Geography': '#14B8A6',
  };
  
  return colorMap[subjectName] || '#667EEA';
}