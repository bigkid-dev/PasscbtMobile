"use client";

import { useState } from "react";
import StudyCalendar from "./StudyCalendar";

interface StudyPlanDashboardProps {
  studyPlans: any[];
}

export default function StudyPlanDashboard({
  studyPlans,
}: StudyPlanDashboardProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedPlan, setSelectedPlan] = useState<any>(studyPlans[0]);



  // Calculate progress
  const calculateProgress = (plan: any) => {
    const totalItems = plan.items.length;
    const completedItems = plan.items.filter(
      (item: any) => item.completed,
    ).length;
    return totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;
  };

  // Get today's tasks
  const getTodaysTasks = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return studyPlans.flatMap((plan) =>
      plan.items
        .filter((item: any) => {
          const itemDate = new Date(item.date);
          itemDate.setHours(0, 0, 0, 0);
          return itemDate.getTime() === today.getTime();
        })
        .map((item: any) => ({
          ...item,
          planTitle: plan.title,
          planColor: plan.color,
        })),
    );
  };

  return (
    <div className="min-h-screen bg-black text-white p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Study Plan Dashboard</h1>
        <p className="text-gray-400">Track your 30-day learning journey</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {studyPlans.map((plan) => (
          <div
            key={plan.id}
            className="bg-gray-900 rounded-2xl p-6 border border-gray-800 hover:border-gray-700 transition-colors cursor-pointer"
            onClick={() => setSelectedPlan(plan)}
          >
            <div className="flex items-center justify-between mb-4">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: plan.color }}
              />
              <span className="text-gray-400 text-sm">
                {calculateProgress(plan)}% Complete
              </span>
            </div>
            <h3 className="text-xl font-semibold mb-2">{plan.title}</h3>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">
                {plan.items.filter((item: any) => item.completed).length} /{" "}
                {plan.items.length} topics
              </span>
              <div className="text-sm px-3 py-1 rounded-full bg-gray-800">
                {plan.subject?.code}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar - Takes 2/3 */}
        <div className="lg:col-span-2">
          <StudyCalendar
            studyPlans={studyPlans}
            onEventClick={(item) => {
              console.log("Event clicked:", item);
            }}
          />
        </div>

        {/* Today's Tasks & Progress */}
        <div className="space-y-6">
          {/* Today's Tasks */}
          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
            <h3 className="text-xl font-semibold mb-4">Today's Tasks</h3>
            <div className="space-y-4">
              {getTodaysTasks().map((task, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-xl border ${
                    task.completed
                      ? "border-green-500/30 bg-green-500/10"
                      : "border-gray-700 bg-gray-800/50"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center">
                      <div
                        className="w-2 h-2 rounded-full mr-2"
                        style={{ backgroundColor: task.planColor }}
                      />
                      <span className="text-sm text-gray-400">
                        {task.planTitle}
                      </span>
                    </div>
                    <span className="text-sm text-gray-400">
                      {task.duration} min
                    </span>
                  </div>
                  <h4 className="font-medium mb-2">{task.topic.title}</h4>
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => {
                        /* Mark complete */
                      }}
                      className={`px-3 py-1 text-sm rounded-lg ${
                        task.completed
                          ? "bg-green-500/20 text-green-400"
                          : "bg-gray-700 hover:bg-gray-600"
                      }`}
                    >
                      {task.completed ? "Completed" : "Mark Complete"}
                    </button>
                    <span className="text-xs text-gray-500">
                      {new Date(task.date).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Progress Chart */}
          {/* <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
            <h3 className="text-xl font-semibold mb-4">Overall Progress</h3>
            <ProgressChart studyPlans={studyPlans} />
          </div> */}
        </div>
      </div>

      {/* Topic List Modal */}
      {/* {selectedPlan && (
        <TopicList
          studyPlan={selectedPlan}
          isOpen={!!selectedPlan}
          onClose={() => setSelectedPlan(null)}
        />
      )} */}
    </div>
  );
}
