// hooks/useUserStats.js
"use client";
import { useState, useEffect } from "react";

export function useUserStats(userId: string) {
  const [stats, setStats] = useState({
    topicsCompleted: 0,
    averageScore: 0,
    studyTime: "0h 0m",
    studyTimeMinutes: 0,
    completionRate: 0,
    lastActiveAt: null,
    hasOnboarded: false,
    isLoading: true,
    error: null as string | null,
  });

  const [isClient, setIsClient] = useState(false); // Client-side check

  // Ensure the code runs only on the client-side
  useEffect(() => {
    setIsClient(true); // Mark the component as rendered on the client side
  }, []);

  useEffect(() => {
    if (!userId || !isClient) return; // Don't fetch on SSR or if no userId

    const fetchStats = async () => {
      try {
        const response = await fetch(`/api/users/info/${userId}/stats`);
        const data = await response.json();

        if (data.success) {
          setStats({
            ...data.data,
            isLoading: false,
            error: null,
          });
        } else {
          setStats((prev) => ({
            ...prev,
            isLoading: false,
            error: "Failed to fetch stats",
          }));
        }
      } catch (error) {
        setStats((prev) => ({
          ...prev,
          isLoading: false,
          error: error instanceof Error ? error.message : String(error),
        }));
      }
    };

    fetchStats();

    // Optional: Refresh stats every 5 minutes
    const interval = setInterval(fetchStats, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [userId, isClient]); // Dependency on client-side rendering and userId

  // Helper functions for formatted data
  const getAverageScoreFormatted = () => {
    return `${stats.averageScore}%`;
  };

  const getCompletionRateFormatted = () => {
    return `${stats.completionRate}%`;
  };

  const getStudyTimeFormatted = () => {
    return stats.studyTime;
  };

  const getTopicsCompletedFormatted = () => {
    return stats.topicsCompleted;
  };

  return {
    ...stats,
    // Formatted helpers
    formattedAverageScore: getAverageScoreFormatted(),
    formattedCompletionRate: getCompletionRateFormatted(),
    formattedStudyTime: getStudyTimeFormatted(),
    formattedTopicsCompleted: getTopicsCompletedFormatted(),

    // Refresh function
    refresh: async () => {
      setStats((prev) => ({ ...prev, isLoading: true }));
      try {
        const response = await fetch(`/api/users/${userId}/stats`);
        const data = await response.json();
        if (data.success) {
          setStats({
            ...data.data,
            isLoading: false,
            error: null,
          });
        }
      } catch (error) {
        setStats((prev) => ({
          ...prev,
          isLoading: false,
          error: error instanceof Error ? error.message : String(error),
        }));
      }
    },
  };
}
