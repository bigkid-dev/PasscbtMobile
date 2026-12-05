// hooks/useStudyTimer.js
import { useEffect, useRef, useState } from "react";
import { useVisibilityChange } from "./useVisbilityChange";

export function useStudyTimer(userId: string, intervalMinutes = 10) {
  const [studyMinutes, setStudyMinutes] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const isPageVisible = useVisibilityChange(); // Custom hook for tab visibility

  // Function to send study time to backend
  const syncStudyTime = async (minutes: number) => {
    try {
      const response = await fetch(`/api/metrics/study-time/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ minutes }),
      });

      const data = await response.json();
      if (data.success) {
        setStudyMinutes((prev) => prev + minutes);
      }
    } catch (error) {
      console.error("Failed to sync study time:", error);
    }
  };

  // Start/stop timer based on tab visibility
  useEffect(() => {
    if (isPageVisible && !intervalRef.current) {
      // Tab is active - start tracking
      setIsActive(true);

      // Send initial ping
      syncStudyTime(0); // Just updates lastActiveAt

      // Set up interval for every 10 minutes
      intervalRef.current = setInterval(
        () => {
          syncStudyTime(intervalMinutes);
        },
        intervalMinutes * 60 * 1000,
      );
    } else if (!isPageVisible && intervalRef.current) {
      // Tab is inactive - stop tracking
      clearInterval(intervalRef.current);
      intervalRef.current = null;
      setIsActive(false);
    }

    // Cleanup on unmount
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isPageVisible, userId, intervalMinutes]);

  return {
    isActive,
    studyMinutes,
    totalStudyHours: (studyMinutes / 60).toFixed(1),
  };
}
