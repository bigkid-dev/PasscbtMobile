"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  FiTrendingUp,
  FiTarget,
  FiAward,
  FiClock,
  FiBook,
  FiCheckCircle,
  FiBarChart2,
  FiPieChart,
} from "react-icons/fi";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from "recharts";
import { useQuery } from "@tanstack/react-query";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { subjectData } from "@/lib/data";
import { format, parseISO, subDays, isWithinInterval } from "date-fns";
import useStore from "@/store/useStore";

// Types
interface ExamResult {
  id: string;
  subject: string;
  subjectCode: string;
  score: number;
  totalQuestions: number;
  isCompleted: boolean;
  createdAt: string;
  timeTaken: number;
}

// Add these types at the top with your other interfaces
interface StudyPlanItem {
  id: string;
  topicId: string;
  date: string;
  completed: boolean;
  notes: string;
  duration: number;
  topic: {
    title: string;
    id: string;
  };
}

interface StudyPlan {
  id: string;
  title: string;
  subject: {
    code: string;
    name?: string;
  };
  items: StudyPlanItem[];
}

// Fetch functions


const fetchStudyPlans = async (userId: string) => {
  const res = await fetch(`/api/study-plans/user/${userId}`);
  return res.json();
};

const COLORS = [
  "#3E6AE1",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
  "#FF4D4D",
];

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState("30");

  const userId = useStore((state) => state.userId);
  // Fetch data
  const exams  = [
    {
      id: "cmmff45xh006apducvshy9px1",
      title: "Use of English Practice Test",
      subject: "Use of English",
      subjectCode: "ENG",
      timeLimit: 1200,
      startTime: "2026-03-06T21:50:15.312Z",
      endTime: "2026-03-06T23:50:15.312Z",
      isCompleted: false,
      createdAt: "2026-03-06T21:40:02.693Z",
      score: 0,
      timeTaken: 0,
      totalQuestions: 40,
      type: "STANDARD",
    },
    {
      id: "cmmfeclhl004kpducuuwvlohk",
      title: "Use of English Practice Test",
      subject: "Use of English",
      subjectCode: "ENG",
      timeLimit: 3600,
      isCompleted: false,
      createdAt: "2026-03-06T21:18:36.489Z",
      score: 0,
      timeTaken: 0,
      totalQuestions: 40,
      type: "STANDARD",
    },
    {
      id: "cmmfecfsh003fpduca2qqcfyy",
      title: "Physics Practice Test",
      subject: "Physics",
      subjectCode: "PHY",
      timeLimit: 2400,
      isCompleted: false,
      createdAt: "2026-03-06T21:18:29.104Z",
      score: 0,
      timeTaken: 0,
      totalQuestions: 40,
      type: "STANDARD",
    },
    {
      id: "cmmfecche002apducbr9wzuhx",
      title: "Chemistry Practice Test",
      subject: "Chemistry",
      subjectCode: "CHE",
      timeLimit: 2400,
      isCompleted: false,
      createdAt: "2026-03-06T21:18:24.818Z",
      score: 0,
      timeTaken: 0,
      totalQuestions: 40,
      type: "STANDARD",
    },
    {
      id: "cmmfec3010015pducwhf5bsik",
      title: "Biology Practice Test",
      subject: "Biology",
      subjectCode: "BIO",
      timeLimit: 2400,
      isCompleted: false,
      createdAt: "2026-03-06T21:18:12.529Z",
      score: 0,
      timeTaken: 0,
      totalQuestions: 40,
      type: "STANDARD",
    },
    {
      id: "cmmamwk4r001tpdu3t2wwqkrf",
      title: "Biology Practice Test",
      subject: "Biology",
      subjectCode: "BIO",
      timeLimit: 1200,
      startTime: "2026-03-03T13:19:36.939Z",
      endTime: "2026-03-03T15:19:36.939Z",
      isCompleted: true,
      createdAt: "2026-03-03T13:19:13.899Z",
      score: 7,
      timeTaken: 0,
      totalQuestions: 40,
      type: "STANDARD",
    },
    {
      id: "cmmakzy6m0000pdu394iglbnc",
      title: "Use of English Practice Test",
      subject: "Use of English",
      subjectCode: "ENG",
      timeLimit: 1200,
      startTime: "2026-03-03T12:52:26.894Z",
      endTime: "2026-03-03T14:52:26.894Z",
      isCompleted: true,
      createdAt: "2026-03-03T12:25:52.839Z",
      score: 5,
      timeTaken: 0,
      totalQuestions: 40,
      type: "STANDARD",
    },
  ];

  const { data: studyPlans = [] } = useQuery({
    queryKey: ["study-plans", userId],
    queryFn: () => fetchStudyPlans(userId),
  });

  console.log("study", studyPlans)

  // Process analytics data
  const analytics = useMemo(() => {
    const now = new Date();
    const startDate = subDays(now, parseInt(timeRange));

    // Filter exams by date range
    const filteredExams = exams.filter(
      (e: ExamResult) =>
        e.isCompleted &&
        isWithinInterval(parseISO(e.createdAt), { start: startDate, end: now }),
    );

    console.log(filteredExams, "filtered")

    // Performance over time
    const performanceData = Array.from({ length: 7 }, (_, i) => {
      const date = subDays(now, 6 - i);
      const dayExams = filteredExams.filter(
        (e: ExamResult) =>
          format(parseISO(e.createdAt), "yyyy-MM-dd") ===
          format(date, "yyyy-MM-dd"),
      );
      const avgScore = dayExams.length
        ? dayExams.reduce(
            (acc: number, e: ExamResult) =>
              acc + (e.score / e.totalQuestions) * 100,
            0,
          ) / dayExams.length
        : 0;
      return { date: format(date, "EEE"), score: Math.round(avgScore) };
    });

    // Subject performance
    const subjectPerformance = filteredExams.reduce(
      (acc: any, exam: ExamResult) => {
        const subject = subjectData.find((s) => s.code === exam.subjectCode);
        const percentage = (exam.score / exam.totalQuestions) * 100;
        if (
          !acc[exam.subjectCode] ||
          acc[exam.subjectCode].score < percentage
        ) {
          acc[exam.subjectCode] = {
            subject: exam.subjectCode,
            name: subject?.name || exam.subject,
            score: Math.round(percentage),
            color: subject?.color || "#6B7280",
          };
        }
        return acc;
      },
      {},
    );

    // Study plan completion
    const totalTopics = studyPlans.reduce(
      (acc: number, plan: StudyPlan) => acc + plan.items.length,
      0,
    );
    const completedTopics = studyPlans.reduce(
      (acc: number, plan: StudyPlan) =>
        acc + plan.items.filter((i) => i.completed).length,
      0,
    );

    // Weekly study activity
    const weeklyActivity = Array.from({ length: 7 }, (_, i) => {
      const date = subDays(now, 6 - i);
      const dayCompleted = studyPlans
        .flatMap((plan: StudyPlan) => plan.items)
        .filter(
          (item: StudyPlanItem) =>
            item.completed &&
            format(parseISO(item.date), "yyyy-MM-dd") ===
              format(date, "yyyy-MM-dd"),
        ).length;

      return {
        day: format(date, "EEE"),
        completed: dayCompleted,
      };
    });

    // Score distribution
    const scoreRanges = [
      { range: "0-20%", count: 0 },
      { range: "21-40%", count: 0 },
      { range: "41-60%", count: 0 },
      { range: "61-80%", count: 0 },
      { range: "81-100%", count: 0 },
    ];

    filteredExams.forEach((exam: ExamResult) => {
      const percentage = (exam.score / exam.totalQuestions) * 100;
      if (percentage <= 20) scoreRanges[0].count++;
      else if (percentage <= 40) scoreRanges[1].count++;
      else if (percentage <= 60) scoreRanges[2].count++;
      else if (percentage <= 80) scoreRanges[3].count++;
      else scoreRanges[4].count++;
    });

    return {
      performanceData,
      subjectPerformance: Object.values(subjectPerformance),
      studyProgress: {
        completed: completedTopics,
        total: totalTopics,
        percentage: totalTopics
          ? Math.round((completedTopics / totalTopics) * 100)
          : 0,
      },
      weeklyActivity,
      scoreRanges,
      avgScore:
        performanceData.reduce((acc, d) => acc + d.score, 0) /
          performanceData.filter((d) => d.score > 0).length || 0,
      totalExams: filteredExams.length,
      bestSubject: Object.values(subjectPerformance).sort(
        (a: any, b: any) => b.score - a.score,
      )[0] as any,
    };
  }, [exams, studyPlans, timeRange]);

  const metrics = [
    {
      icon: FiTrendingUp,
      label: "Avg Score",
      value: `${Math.round(analytics.avgScore)}%`,
      subtext: `from ${analytics.totalExams} exams`,
      color: "#3E6AE1",
    },
    {
      icon: FiTarget,
      label: "Study Progress",
      value: `${analytics.studyProgress.percentage}%`,
      subtext: `${analytics.studyProgress.completed}/${analytics.studyProgress.total} topics`,
      color: "#10B981",
    },
    {
      icon: FiAward,
      label: "Best Subject",
      value: analytics.bestSubject?.name || "—",
      subtext: analytics.bestSubject ? `${analytics.bestSubject.score}%` : "",
      color: "#FF4D4D",
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <DashboardHeader
        title="Performance Analytics"
        subtitle="Data-driven insights to help you pass"
      />

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {metrics.map((metric, i) => (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="rounded-2xl p-6 relative overflow-hidden group cursor-pointer"
            style={{
              background: "linear-gradient(135deg, #0C0F15 0%, #171A20 100%)",
              border: `1px solid ${metric.color}30`,
            }}
            whileHover={{ y: -4 }}
          >
            <div
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
              style={{
                background: `radial-gradient(circle at top right, ${metric.color}20, transparent)`,
              }}
            />
            <metric.icon size={32} style={{ color: metric.color }} />
            <h3 className="text-3xl font-bold mt-4 mb-1">{metric.value}</h3>
            <p className="text-sm opacity-70">{metric.label}</p>
            <p className="text-xs opacity-50 mt-2">{metric.subtext}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Performance Trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl p-6"
          style={{
            background: "linear-gradient(135deg, #0C0F15 0%, #171A20 100%)",
            border: "1px solid rgba(62, 106, 225, 0.3)",
          }}
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <FiTrendingUp className="text-[#3E6AE1]" />
                Performance Trend
              </h3>
              <p className="text-sm opacity-50">Score progression over time</p>
            </div>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-3 py-1 rounded-lg bg-transparent border border-opacity-20 text-sm"
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
            </select>
          </div>

          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={analytics.performanceData}>
              <defs>
                <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3E6AE1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3E6AE1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#2A2F38" />
              <XAxis dataKey="date" stroke="#6B7280" />
              <YAxis stroke="#6B7280" domain={[0, 100]} />
              <Tooltip
                contentStyle={{
                  background: "#0C0F15",
                  border: "1px solid #2A2F38",
                }}
                labelStyle={{ color: "#fff" }}
              />
              <Area
                type="monotone"
                dataKey="score"
                stroke="#3E6AE1"
                fill="url(#scoreGradient)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Subject Performance Radar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl p-6"
          style={{
            background: "linear-gradient(135deg, #0C0F15 0%, #171A20 100%)",
            border: "1px solid rgba(16, 185, 129, 0.3)",
          }}
        >
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <FiTarget className="text-[#10B981]" />
            Subject Mastery
          </h3>

          <ResponsiveContainer width="100%" height={250}>
            <RadarChart data={analytics.subjectPerformance}>
              <PolarGrid stroke="#2A2F38" />
              <PolarAngleAxis
                dataKey="subject"
                stroke="#6B7280"
                tick={{ fill: "#9CA3AF", fontSize: 12 }}
              />
              <PolarRadiusAxis domain={[0, 100]} stroke="#2A2F38" />
              <Radar
                name="Score"
                dataKey="score"
                stroke="#10B981"
                fill="#10B981"
                fillOpacity={0.3}
              />
              <Tooltip
                contentStyle={{
                  background: "#0C0F15",
                  border: "1px solid #2A2F38",
                }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Study Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl p-6"
          style={{
            background: "linear-gradient(135deg, #0C0F15 0%, #171A20 100%)",
            border: "1px solid rgba(245, 158, 11, 0.3)",
          }}
        >
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <FiClock className="text-[#F59E0B]" />
            Weekly Study Activity
          </h3>

          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={analytics.weeklyActivity}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2A2F38" />
              <XAxis dataKey="day" stroke="#6B7280" />
              <YAxis stroke="#6B7280" />
              <Tooltip
                contentStyle={{
                  background: "#0C0F15",
                  border: "1px solid #2A2F38",
                }}
              />
              <Bar dataKey="completed" fill="#F59E0B" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Score Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl p-6"
          style={{
            background: "linear-gradient(135deg, #0C0F15 0%, #171A20 100%)",
            border: "1px solid rgba(239, 68, 68, 0.3)",
          }}
        >
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <FiPieChart className="text-[#EF4444]" />
            Score Distribution
          </h3>

          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={analytics.scoreRanges.filter((d) => d.count > 0)}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="count"
                label={({ name, percent }) =>
                  `${name} (${(percent! * 100).toFixed(0)}%)`
                }
              >
                {analytics.scoreRanges.map((entry, index) => (
                  <Cell
                    key={entry.range}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: "#d9dce2",
                  border: "1px solid #2A2F38",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Insights Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl p-6 grid grid-cols-1 md:grid-cols-2 gap-6"
        style={{
          background: "linear-gradient(135deg, #0C0F15 0%, #171A20 100%)",
          border: "1px solid rgba(62, 106, 225, 0.3)",
        }}
      >
        <div>
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
            <FiCheckCircle className="text-[#10B981]" />
            Recommendations
          </h3>
          <ul className="space-y-2 text-sm opacity-80">
            {analytics.subjectPerformance
              .sort((a: any, b: any) => a.score - b.score)
              .slice(0, 2)
              .map((subj: any) => (
                <li key={subj.subject} className="flex items-center gap-2">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: subj.color }}
                  />
                  Focus more on {subj.name} ({subj.score}% mastery)
                </li>
              ))}
            {analytics.studyProgress.percentage < 50 && (
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
                Increase study consistency to improve scores
              </li>
            )}
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#3E6AE1]" />
              Target {Math.min(100, Math.round(analytics.avgScore + 10))}% on
              next exam
            </li>
          </ul>
        </div>
        <div>
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
            <FiBarChart2 className="text-[#FF4D4D]" />
            Quick Stats
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-2xl font-bold text-[#3E6AE1]">
                {analytics.totalExams}
              </p>
              <p className="text-xs opacity-60">Total Exams</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-[#10B981]">
                {analytics.studyProgress.completed}
              </p>
              <p className="text-xs opacity-60">Topics Done</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-[#F59E0B]">
                {analytics.subjectPerformance.length}
              </p>
              <p className="text-xs opacity-60">Subjects Active</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-[#EF4444]">
                {analytics.scoreRanges[4]?.count || 0}
              </p>
              <p className="text-xs opacity-60">Top Scores</p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
