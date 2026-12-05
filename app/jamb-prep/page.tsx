// app/dashboard/jamb-prep/page.tsx
"use client";

import {
  FiBook,
  FiTarget,
  FiTrendingUp,
  FiClock,
  FiAward,
  FiCalendar,
  FiBarChart2,
  FiZap,
  FiCheckCircle,
  FiPieChart,
} from "react-icons/fi";

const subjects = [
  {
    name: "English Language",
    icon: FiBook,
    color: "#3E6AE1",
    questions: 2850,
    materials: 45,
  },
  {
    name: "Mathematics",
    icon: FiTarget,
    color: "#E14E3E",
    questions: 3200,
    materials: 52,
  },
  {
    name: "Chemistry",
    icon: FiZap,
    color: "#3EE1B6",
    questions: 2450,
    materials: 38,
  },
  {
    name: "Biology",
    icon: FiTrendingUp,
    color: "#4CAF50",
    questions: 2780,
    materials: 41,
  },
  {
    name: "Physics",
    icon: FiZap,
    color: "#FF9800",
    questions: 2100,
    materials: 35,
  },
  {
    name: "C.R.S",
    icon: FiBook,
    color: "#9C27B0",
    questions: 1250,
    materials: 22,
  },
  {
    name: "Government",
    icon: FiAward,
    color: "#F44336",
    questions: 1680,
    materials: 28,
  },
  {
    name: "Commerce",
    icon: FiBarChart2,
    color: "#00BCD4",
    questions: 1420,
    materials: 24,
  },
  {
    name: "Financial Accounting",
    icon: FiPieChart,
    color: "#795548",
    questions: 1560,
    materials: 26,
  },
  {
    name: "Economics",
    icon: FiTrendingUp,
    color: "#607D8B",
    questions: 1950,
    materials: 32,
  },
  {
    name: "Geography",
    icon: FiTarget,
    color: "#8BC34A",
    questions: 1720,
    materials: 29,
  },
  {
    name: "Literature",
    icon: FiBook,
    color: "#E91E63",
    questions: 1830,
    materials: 31,
  },
];

// Stats data
const stats = [
  { label: "Total Questions", value: "25,350", icon: FiCheckCircle },
  { label: "Study Materials", value: "403", icon: FiBook },
  { label: "Subjects", value: "12", icon: FiTarget },
];

// Category summary
const categories = [
  { name: "Sciences", count: 4, questions: 10530, color: "#3EE1B6" },
  { name: "Arts", count: 3, questions: 4760, color: "#E91E63" },
  { name: "Commercial", count: 4, questions: 6550, color: "#00BCD4" },
  { name: "General", count: 1, questions: 2850, color: "#3E6AE1" },
];

export default function JambPrepPage() {
  return (
    <>
      <div className="min-h-screen bg-[#0A0C10] text-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          {/* Header */}
          <div className="border-b border-gray-800 pb-6">
            <h1 className="text-3xl font-bold text-white">
              JAMB Preparation Hub
            </h1>
            <p className="text-gray-400 mt-2">
              Complete resource center for UTME candidates
            </p>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="bg-[#14171C] rounded-xl p-5 border border-gray-800"
              >
                <div className="flex items-center gap-3 mb-2">
                  <stat.icon className="w-5 h-5 text-[#3E6AE1]" />
                  <span className="text-2xl font-bold text-white">
                    {stat.value}
                  </span>
                </div>
                <div className="text-sm text-gray-500">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Category Breakdown */}
          <div className="bg-[#14171C] rounded-xl p-6 border border-gray-800">
            <h2 className="text-lg font-semibold text-white mb-4">
              Subject Categories
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {categories.map((cat) => (
                <div key={cat.name} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="text-white font-medium">{cat.name}</span>
                  </div>
                  <div className="text-2xl font-bold text-white">
                    {cat.questions.toLocaleString()}
                  </div>
                  <div className="text-xs text-gray-500">
                    {cat.count} subjects · {cat.questions} questions
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Subjects Grid */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">
                Available Subjects
              </h2>
              <span className="text-xs text-gray-500 bg-[#14171C] px-3 py-1 rounded-full border border-gray-800">
                {subjects.length} subjects total
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {subjects.map((subject) => {
                const Icon = subject.icon;

                return (
                  <div
                    key={subject.name}
                    className="bg-[#14171C] rounded-xl p-5 border border-gray-800 hover:border-gray-700 transition-colors"
                  >
                    <div className="flex items-start gap-4">
                      {/* Icon */}
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: `${subject.color}20` }}
                      >
                        <Icon
                          className="w-6 h-6"
                          style={{ color: subject.color }}
                        />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-white mb-2 truncate">
                          {subject.name}
                        </h3>

                        <div className="flex items-center gap-4 text-sm">
                          <div>
                            <span className="text-gray-500">Questions</span>
                            <p className="text-white font-medium">
                              {subject.questions.toLocaleString()}
                            </p>
                          </div>
                          <div>
                            <span className="text-gray-500">Materials</span>
                            <p className="text-white font-medium">
                              {subject.materials}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Progress indicator */}
                    <div className="mt-4 pt-3 border-t border-gray-800">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-500">Coverage</span>
                        <span className="text-white">
                          {Math.round((subject.questions / 3500) * 100)}%
                        </span>
                      </div>
                      <div className="w-full h-1 bg-gray-800 rounded-full mt-1">
                        <div
                          className="h-1 rounded-full"
                          style={{
                            width: `${(subject.questions / 3500) * 100}%`,
                            backgroundColor: subject.color,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Stats Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Total Questions Card */}
            <div className="bg-[#14171C] rounded-xl p-6 border border-gray-800">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-[#3E6AE1]/20 flex items-center justify-center">
                  <FiCheckCircle className="w-5 h-5 text-[#3E6AE1]" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">25,350</div>
                  <div className="text-sm text-gray-500">
                    Practice Questions
                  </div>
                </div>
              </div>
              <p className="text-xs text-gray-600">
                Covering all JAMB syllabus topics and past questions
              </p>
            </div>

            {/* Study Materials Card */}
            <div className="bg-[#14171C] rounded-xl p-6 border border-gray-800">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-[#3EE1B6]/20 flex items-center justify-center">
                  <FiBook className="w-5 h-5 text-[#3EE1B6]" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">403</div>
                  <div className="text-sm text-gray-500">Study Materials</div>
                </div>
              </div>
              <p className="text-xs text-gray-600">
                Comprehensive notes, videos, and explanations
              </p>
            </div>

            {/* Performance Tracking Card */}
            <div className="bg-[#14171C] rounded-xl p-6 border border-gray-800">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-[#FF9800]/20 flex items-center justify-center">
                  <FiTrendingUp className="w-5 h-5 text-[#FF9800]" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">94%</div>
                  <div className="text-sm text-gray-500">Success Rate</div>
                </div>
              </div>
              <p className="text-xs text-gray-600">
                Of our students score 250+ in their first attempt
              </p>
            </div>
          </div>

          {/* Bottom Summary */}
          <div className="bg-[#0D0F13] rounded-xl p-6 border border-gray-800 text-center">
            <div className="text-sm text-gray-400 max-w-2xl mx-auto">
              Complete JAMB preparation with over 25,000 practice questions,
              400+ study materials across 12 subjects. Updated for 2026 UTME
              syllabus.
            </div>
            <div className="flex items-center justify-center gap-6 mt-4 text-xs text-gray-600">
              <span>✓ Past Questions (2010-2025)</span>
              <span>✓ Topic by Topic</span>
              <span>✓ Detailed Solutions</span>
              <span>✓ Performance Analytics</span>
            </div>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 underline sm:px-6 lg:px-8 py-16 text-center">
        <a
          href="/about-us"
          className="text-2xl decoration-0 font-bold text-white mb-4"
        >
          Join the movement
        </a>
        <p className="text-gray-400 mb-6 max-w-xl mx-auto">
          Students aren't the problem. The delivery method is. We're fixing it.
        </p>
        <div className="text-sm text-gray-600">passcbt is proudly</div>
        <div className="text-sm text-gray-600">madebylogizon © 2026</div>
      </div>
    </>
  );
}
