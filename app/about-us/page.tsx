// app/about/page.tsx
"use client";

import {
  FiZap,
  FiTarget,
  FiAward,
  FiUsers,
  FiBookOpen,
  FiBarChart2,
  FiTrendingUp,
} from "react-icons/fi";
import {
  LineChart,
  Line,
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
  AreaChart,
  Area,
} from "recharts";

// Attention span data over years
const attentionData = [
  { year: 2000, seconds: 12, label: "2000" },
  { year: 2005, seconds: 10, label: "2005" },
  { year: 2010, seconds: 9, label: "2010" },
  { year: 2015, seconds: 8.2, label: "2015" },
  { year: 2020, seconds: 8, label: "2020" },
  { year: 2024, seconds: 7.8, label: "2024" },
];

// Screen time distribution
const screenTimeData = [
  { name: "Social Media", value: 48, color: "#3E6AE1" },
  { name: "Entertainment", value: 28, color: "#E14E3E" },
  { name: "Gaming", value: 15, color: "#3EE1B6" },
  { name: "Education", value: 9, color: "#FF9800" },
];

// Reading comprehension decline
const comprehensionData = [
  { year: 2017, score: 268, label: "2017" },
  { year: 2019, score: 263, label: "2019" },
  { year: 2022, score: 257, label: "2022" },
  { year: 2024, score: 251, label: "2024" },
];

// Platform comparison
const platformData = [
  { name: "Social Media", engagement: 94, retention: 38 },
  { name: "Gaming", engagement: 89, retention: 72 },
  { name: "Traditional Learning", engagement: 42, retention: 31 },
  { name: "Logizon Method", engagement: 91, retention: 84 },
];

// Daily active users trend
const userTrendData = [
  { month: "Jan", students: 12400 },
  { month: "Feb", students: 18300 },
  { month: "Mar", students: 25400 },
  { month: "Apr", students: 32700 },
  { month: "May", students: 38900 },
  { month: "Jun", students: 45800 },
];

// Team data
const teamMembers = [
  {
    name: "Alex Chen",
    role: "Founder & CEO",
    bio: "Former educator turned technologist",
  },
  {
    name: "Sarah Okonkwo",
    role: "Head of Learning",
    bio: "Curriculum design expert",
  },
  {
    name: "Michael Adebayo",
    role: "CTO",
    bio: "Building scalable learning systems",
  },
  {
    name: "Dr. Grace Emmanuel",
    role: "Cognitive Science Lead",
    bio: "Understanding how young minds learn",
  },
];

const COLORS = [
  "#3E6AE1",
  "#E14E3E",
  "#3EE1B6",
  "#FF9800",
  "#9C27B0",
  "#00BCD4",
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#1E2128] p-3 rounded-lg border border-gray-700 text-sm">
        <p className="text-gray-300">{label}</p>
        <p className="text-white font-semibold">
          {payload[0].value}
          {payload[0].unit || ""}
        </p>
      </div>
    );
  }
  return null;
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#0A0C10] text-gray-200">
      {/* Hero Section */}
      <div className="border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="max-w-3xl">
            <div className="text-sm text-[#3E6AE1] font-semibold mb-4 tracking-wider">
              PASSCBT IS MADE BY LOGIZON
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
              Engineering the future
              <br />
              of learning
            </h1>
            <p className="text-xl text-gray-400 leading-relaxed">
              At Logizon we are rebuilding how young minds engage with education, meeting
              them where they are, not where we wish them to be.
            </p>
          </div>
        </div>
      </div>

      {/* The Challenge Section - Data Visualizations */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-white mb-4">
            The attention crisis
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            A generation shaped by technology deserves technology that shapes
            them differently.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Attention Span Line Chart */}
          <div className="bg-[#14171C] rounded-xl p-6 border border-gray-800">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">
                Average Attention Span
              </h3>
              <FiTrendingUp className="text-red-500 rotate-180" />
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={attentionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2A2F38" />
                  <XAxis dataKey="label" stroke="#5C5D61" />
                  <YAxis stroke="#5C5D61" unit="s" />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="seconds"
                    stroke="#E14E3E"
                    strokeWidth={3}
                    dot={{ fill: "#E14E3E", r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="text-sm text-gray-500 mt-4">
              From 12 seconds in 2000 to under 8 seconds today
            </p>
          </div>

          {/* Screen Time Pie Chart */}
          <div className="bg-[#14171C] rounded-xl p-6 border border-gray-800">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">
                Daily Screen Time Distribution
              </h3>
              <FiBarChart2 className="text-[#3E6AE1]" />
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={screenTimeData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {screenTimeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap justify-center gap-4 mt-4">
              {screenTimeData.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-xs text-gray-400">
                    {item.name}: {item.value}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Reading Comprehension Decline */}
          <div className="bg-[#14171C] rounded-xl p-6 border border-gray-800">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">
                Reading Comprehension Scores
              </h3>
              <FiTrendingUp className="text-red-500 rotate-180" />
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={comprehensionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2A2F38" />
                  <XAxis dataKey="label" stroke="#5C5D61" />
                  <YAxis stroke="#5C5D61" domain={[240, 280]} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="#FF9800"
                    fill="#FF9800"
                    fillOpacity={0.2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <p className="text-sm text-gray-500 mt-4">
              Sharpest decline in three decades (NAEP data)
            </p>
          </div>

          {/* Platform Comparison */}
          <div className="bg-[#14171C] rounded-xl p-6 border border-gray-800">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">
                Engagement × Retention
              </h3>
              <FiTarget className="text-[#3EE1B6]" />
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={platformData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#2A2F38" />
                  <XAxis type="number" stroke="#5C5D61" unit="%" />
                  <YAxis
                    type="category"
                    dataKey="name"
                    stroke="#5C5D61"
                    width={100}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar
                    dataKey="engagement"
                    fill="#3E6AE1"
                    name="Engagement %"
                  />
                  <Bar dataKey="retention" fill="#3EE1B6" name="Retention %" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* How We're Solving It */}
      <div className="bg-[#0D0F13] border-y border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white mb-4">
              Same mechanics. Different outcome.
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              We've studied what makes social media addictive. We're applying
              those principles to learning.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-[#14171C] p-8 rounded-xl border border-gray-800">
              <div className="w-12 h-12 bg-[#3E6AE1]/20 rounded-lg flex items-center justify-center mb-4">
                <FiZap className="w-6 h-6 text-[#3E6AE1]" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">
                Bite-sized mastery
              </h3>
              <p className="text-gray-400">
                5-minute lessons that respect shortened attention spans while
                building deep understanding.
              </p>
            </div>

            <div className="bg-[#14171C] p-8 rounded-xl border border-gray-800">
              <div className="w-12 h-12 bg-[#3EE1B6]/20 rounded-lg flex items-center justify-center mb-4">
                <FiTarget className="w-6 h-6 text-[#3EE1B6]" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">
                Dopamine for growth
              </h3>
              <p className="text-gray-400">
                Streaks, rewards, and progress that trigger the same reward
                centers as social media.
              </p>
            </div>

            <div className="bg-[#14171C] p-8 rounded-xl border border-gray-800">
              <div className="w-12 h-12 bg-[#FF9800]/20 rounded-lg flex items-center justify-center mb-4">
                <FiTrendingUp className="w-6 h-6 text-[#FF9800]" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">
                Real-time feedback
              </h3>
              <p className="text-gray-400">
                Immediate results and adaptive difficulty that keeps learners in
                flow state.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Growth Metrics */}
      {/* <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <h2 className="text-3xl font-bold text-white">Already working</h2>
            <p className="text-gray-400">
              Students aren't the problem. The delivery method is. We're proving
              it.
            </p>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#3E6AE1]/20 flex items-center justify-center">
                  <FiUsers className="w-5 h-5 text-[#3E6AE1]" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">45,800+</div>
                  <div className="text-sm text-gray-500">Active learners</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#3EE1B6]/20 flex items-center justify-center">
                  <FiBookOpen className="w-5 h-5 text-[#3EE1B6]" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">1.2M+</div>
                  <div className="text-sm text-gray-500">Lessons completed</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#FF9800]/20 flex items-center justify-center">
                  <FiAward className="w-5 h-5 text-[#FF9800]" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">94%</div>
                  <div className="text-sm text-gray-500">Completion rate</div>
                </div>
              </div>
            </div>
          </div>

         
          <div className="lg:col-span-2 bg-[#14171C] rounded-xl p-6 border border-gray-800">
            <h3 className="text-lg font-semibold text-white mb-6">
              Monthly Active Students
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={userTrendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2A2F38" />
                  <XAxis dataKey="month" stroke="#5C5D61" />
                  <YAxis stroke="#5C5D61" />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="students"
                    stroke="#3E6AE1"
                    fill="#3E6AE1"
                    fillOpacity={0.2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div> */}

      {/* Team Section */}
      {/* <div className="bg-[#0D0F13] border-y border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-4">The team</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Educators, engineers, and cognitive scientists who understand the
              challenge.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {teamMembers.map((member) => (
              <div key={member.name} className="bg-[#14171C] p-6 rounded-xl border border-gray-800">
                <div className="w-16 h-16 rounded-full bg-[#3E6AE1]/20 mb-4"></div>
                <h3 className="text-lg font-semibold text-white">{member.name}</h3>
                <p className="text-sm text-[#3E6AE1] mb-2">{member.role}</p>
                <p className="text-sm text-gray-500">{member.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </div> */}

      {/* Footer CTA */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h1 className="text-2xl font-bold text-white mb-4">
          Join the movement
        </h1>
        <p className="text-gray-400 mb-6 max-w-xl mx-auto">
           Students aren't the problem. The delivery method is. We're fixing it.
        </p>
        <div className="text-sm text-gray-600">passcbt is proudly</div>
        <div className="text-sm text-gray-600">madebylogizon © 2026</div>
      </div>
    </div>
  );
}
