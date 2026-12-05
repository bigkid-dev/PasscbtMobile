"use client"

import { useStudyTimer } from "@/hookes/useStudyTimer";
import { useState, useEffect } from "react";

export function StudyPage({
  userId,
  visible,
}: {
  userId: string;
  visible?: boolean;
}) {
  const { isActive, totalStudyHours } = useStudyTimer(userId, 10);
  const [selectedGoal, setSelectedGoal] = useState(2);
  const [displayMinutes, setDisplayMinutes] = useState(0);
  const [isClient, setIsClient] = useState(false); // Check if it's running on the client-side

  // Ensure the component runs on the client-side only
  useEffect(() => {
    setIsClient(true); // Mark the component as rendered on the client-side
  }, []);

  // Live counter that increments every minute, only on the client side
  useEffect(() => {
    if (!isActive || !isClient) return; // Prevent running on SSR

    const interval = setInterval(() => {
      setDisplayMinutes((prev) => prev + 1);
    }, 60000); // Increment every minute

    return () => clearInterval(interval); // Cleanup interval
  }, [isActive, isClient]);

  // Format total hours + live minutes
  const totalHours = parseFloat(totalStudyHours) || 0;
  const totalMins = Math.floor(totalHours * 60) + displayMinutes;
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;

  const hourOptions = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const progress = Math.min((totalMins / 60 / selectedGoal) * 100, 100);

  return (
    <>
      {visible && (
        <div className="mx-auto my-8">
          <div className="bg-gray-900 rounded-xl p-5 shadow-sm border border-gray-800">
            {/* Status */}
            <div className="flex items-center gap-2 mb-3">
              <div
                className={`w-2 h-2 rounded-full ${isActive ? "bg-green-500 animate-pulse" : "bg-gray-600"}`}
              />
              <span className="text-xs text-gray-400">
                {isActive ? "Studying" : "Inactive"}
              </span>
            </div>

            {/* Timer + Goal */}
            <div className="flex items-end justify-between mb-4">
              <div>
                <div className="text-4xl font-mono font-bold text-gray-100">
                  {hrs}h {mins}m
                </div>
                <div className="text-xs text-gray-500 mt-1">Total time</div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400">Goal</span>
                <select
                  value={selectedGoal}
                  onChange={(e) => setSelectedGoal(Number(e.target.value))}
                  className="text-sm font-medium border border-gray-700 rounded px-2 py-1 bg-gray-800 text-gray-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  {hourOptions.map((h) => (
                    <option
                      key={h}
                      value={h}
                      className="bg-gray-800 text-gray-200"
                    >
                      {h}h
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Progress */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-400">Progress</span>
                <span className="font-medium text-blue-400">
                  {progress.toFixed(0)}%
                </span>
              </div>
              <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}