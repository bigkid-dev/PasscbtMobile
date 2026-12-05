// components/StudyPlanConfig.tsx
"use client";

import { useState } from "react";
import { Calendar, Clock, Zap, Moon, Sun, Target } from "lucide-react";

interface StudyPlanConfig {
  startDate: Date;
  hoursPerDay: number;
  daysPerWeek: number[];
  includeWeekends: boolean;
  difficultyLevel: "easy" | "medium" | "hard";
  preferredStudyTime: "morning" | "afternoon" | "evening";
}

interface StudyPlanConfigProps {
  initialConfig?: Partial<StudyPlanConfig>;
  onSubmit: (config: StudyPlanConfig) => void;
  isLoading?: boolean;
}

const daysOfWeek = [
  { id: 1, label: "Mon", name: "Monday" },
  { id: 2, label: "Tue", name: "Tuesday" },
  { id: 3, label: "Wed", name: "Wednesday" },
  { id: 4, label: "Thu", name: "Thursday" },
  { id: 5, label: "Fri", name: "Friday" },
  { id: 6, label: "Sat", name: "Saturday" },
  { id: 0, label: "Sun", name: "Sunday" },
];

const difficultyLevels = [
  {
    id: "easy",
    label: "Easy",
    description: "1-2 topics/day",
    color: "#10B981",
  },
  {
    id: "medium",
    label: "Medium",
    description: "3-4 topics/day",
    color: "#F59E0B",
  },
  { id: "hard", label: "Hard", description: "5+ topics/day", color: "#EF4444" },
];

const studyTimes = [
  { id: "morning", label: "Morning", icon: Sun, color: "#FBBF24" },
  { id: "afternoon", label: "Afternoon", icon: Clock, color: "#10B981" },
  { id: "evening", label: "Evening", icon: Moon, color: "#8B5CF6" },
];

export default function StudyPlanConfig({
  initialConfig,
  onSubmit,
  isLoading = false,
}: StudyPlanConfigProps) {
  const [config, setConfig] = useState<StudyPlanConfig>({
    startDate: initialConfig?.startDate || new Date(),
    hoursPerDay: initialConfig?.hoursPerDay || 2,
    daysPerWeek: initialConfig?.daysPerWeek || [1, 2, 3, 4, 5],
    includeWeekends: initialConfig?.includeWeekends || false,
    difficultyLevel: initialConfig?.difficultyLevel || "medium",
    preferredStudyTime: initialConfig?.preferredStudyTime || "evening",
  });

  const handleDayToggle = (dayId: number) => {
    setConfig((prev) => ({
      ...prev,
      daysPerWeek: prev.daysPerWeek.includes(dayId)
        ? prev.daysPerWeek.filter((d) => d !== dayId)
        : [...prev.daysPerWeek, dayId].sort(),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(config);
  };

  return (
    <div className="min-h-screen bg-black text-white py-4 md:py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header - Simplified */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-cyan-900/50 rounded-lg border border-cyan-800/50">
              <Zap className="w-6 h-6 text-cyan-400" />
            </div>
            <h1 className="text-3xl font-bold">Study Plan Generator</h1>
          </div>
          <p className="text-gray-400">
            Configure your personalized 30-day learning schedule
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Study Duration Section */}
          <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-5">
            <div className="flex items-center gap-3 mb-5">
              <Clock className="w-5 h-5 text-cyan-400" />
              <h3 className="text-lg font-semibold">Study Duration</h3>
            </div>

            <div className="mb-4">
              <div className="flex justify-between mb-3">
                <span className="text-gray-300">Hours per day</span>
                <span className="text-cyan-400 font-bold text-xl">
                  {config.hoursPerDay}h
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="8"
                step="0.5"
                value={config.hoursPerDay}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    hoursPerDay: parseFloat(e.target.value),
                  }))
                }
                className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer slider-thumb"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-2">
                <span>1h</span>
                <span>8h</span>
              </div>
            </div>
          </div>

          {/* Difficulty Level Section */}
          <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-5">
            <div className="flex items-center gap-3 mb-5">
              <Target className="w-5 h-5 text-red-400" />
              <h3 className="text-lg font-semibold">Difficulty Level</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {difficultyLevels.map((level) => (
                <button
                  key={level.id}
                  type="button"
                  onClick={() =>
                    setConfig((prev) => ({
                      ...prev,
                      difficultyLevel: level.id as any,
                    }))
                  }
                  className={`p-4 rounded-lg border-2 transition-colors ${
                    config.difficultyLevel === level.id
                      ? "border-current"
                      : "border-gray-700 hover:border-gray-600"
                  }`}
                  style={
                    config.difficultyLevel === level.id
                      ? {
                          borderColor: level.color,
                          backgroundColor: `${level.color}10`,
                        }
                      : {}
                  }
                >
                  <div className="text-left">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold">{level.label}</span>
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{
                          backgroundColor:
                            config.difficultyLevel === level.id
                              ? level.color
                              : "#4B5563",
                        }}
                      />
                    </div>
                    <p className="text-sm text-gray-400">{level.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Study Schedule Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Days Selection */}
            <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-5">
              <div className="flex items-center gap-3 mb-5">
                <Calendar className="w-5 h-5 text-green-400" />
                <h3 className="text-lg font-semibold">Study Days</h3>
              </div>

              <div className="mb-5">
                <div className="grid grid-cols-7 gap-2 mb-4">
                  {daysOfWeek.map((day) => (
                    <button
                      key={day.id}
                      type="button"
                      onClick={() => handleDayToggle(day.id)}
                      className={`aspect-square rounded-lg flex items-center justify-center transition-colors ${
                        config.daysPerWeek.includes(day.id)
                          ? "bg-green-600 text-white"
                          : "bg-gray-800 text-gray-400 hover:bg-gray-700"
                      }`}
                    >
                      <span className="text-sm font-medium">{day.label}</span>
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <div className="relative">
                      <input
                        type="checkbox"
                        checked={config.includeWeekends}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            includeWeekends: e.target.checked,
                          }))
                        }
                        className="sr-only"
                      />
                      <div
                        className={`w-10 h-5 rounded-full transition-colors ${
                          config.includeWeekends
                            ? "bg-green-600"
                            : "bg-gray-700"
                        }`}
                      >
                        <div
                          className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                            config.includeWeekends
                              ? "transform translate-x-6"
                              : "transform translate-x-0.5"
                          }`}
                        />
                      </div>
                    </div>
                    <span className="text-gray-300">Include Weekends</span>
                  </label>
                  <span className="text-sm text-gray-400">
                    {config.daysPerWeek.length} days/week
                  </span>
                </div>
              </div>
            </div>

            {/* Preferred Time */}
            <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-5">
              <div className="flex items-center gap-3 mb-5">
                <Clock className="w-5 h-5 text-purple-400" />
                <h3 className="text-lg font-semibold">Preferred Time</h3>
              </div>

              <div className="space-y-3">
                {studyTimes.map((time) => {
                  const Icon = time.icon;
                  return (
                    <button
                      key={time.id}
                      type="button"
                      onClick={() =>
                        setConfig((prev) => ({
                          ...prev,
                          preferredStudyTime: time.id as any,
                        }))
                      }
                      className={`w-full p-3 rounded-lg border-2 transition-colors flex items-center justify-between ${
                        config.preferredStudyTime === time.id
                          ? "border-current"
                          : "border-gray-700 hover:border-gray-600"
                      }`}
                      style={
                        config.preferredStudyTime === time.id
                          ? {
                              borderColor: time.color,
                              backgroundColor: `${time.color}10`,
                            }
                          : {}
                      }
                    >
                      <div className="flex items-center gap-3">
                        <Icon
                          className="w-5 h-5"
                          style={{ color: time.color }}
                        />
                        <span className="font-medium">{time.label}</span>
                      </div>
                      {config.preferredStudyTime === time.id && (
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: time.color }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Start Date Section */}
          <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-5">
            <div className="flex items-center gap-3 mb-5">
              <Calendar className="w-5 h-5 text-blue-400" />
              <h3 className="text-lg font-semibold">Start Date</h3>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
              <div>
                <div className="text-sm text-gray-400 mb-1">Selected Date</div>
                <div className="font-medium">
                  {config.startDate.toLocaleDateString("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                  })}
                </div>
              </div>
              <input
                type="date"
                value={config.startDate.toISOString().split("T")[0]}
                min={new Date().toISOString().split("T")[0]}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    startDate: new Date(e.target.value),
                  }))
                }
                className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Summary & Action */}
          <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-5">
            <h3 className="text-xl font-bold mb-5">Plan Summary</h3>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
              <div className="p-3 bg-gray-800/30 rounded-lg">
                <div className="text-xs text-gray-400">Daily Hours</div>
                <div className="text-lg font-semibold text-cyan-400">
                  {config.hoursPerDay}h
                </div>
              </div>
              <div className="p-3 bg-gray-800/30 rounded-lg">
                <div className="text-xs text-gray-400">Study Days</div>
                <div className="text-lg font-semibold text-green-400">
                  {config.daysPerWeek.length}/week
                </div>
              </div>
              <div className="p-3 bg-gray-800/30 rounded-lg">
                <div className="text-xs text-gray-400">Intensity</div>
                <div
                  className="text-lg font-semibold capitalize"
                  style={{
                    color: difficultyLevels.find(
                      (l) => l.id === config.difficultyLevel,
                    )?.color,
                  }}
                >
                  {config.difficultyLevel}
                </div>
              </div>
              <div className="p-3 bg-gray-800/30 rounded-lg">
                <div className="text-xs text-gray-400">Time</div>
                <div className="text-lg font-semibold capitalize text-purple-400">
                  {config.preferredStudyTime}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || config.daysPerWeek.length === 0}
              className="w-full py-3.5 bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-semibold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Zap className="w-5 h-5" />
                  Generate 30-Day Plan
                </>
              )}
            </button>

            <div className="mt-4 text-center text-sm text-gray-400">
              30-day personalized schedule based on your preferences
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
