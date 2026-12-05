// app/dashboard/tests/layout.tsx
"use client";

import { useState, useEffect } from "react";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { FiClock, FiBarChart, FiPlay } from "react-icons/fi";
import { fetchWithAutoRefresh } from "@/lib/refreshClient";
import { syllabusList } from "@/lib/data";
import { Loader } from "@/components/Loader";
import {
  selectRandomQuestions,
  type Question as BaseQuestion,
  type SyllabusItem,
} from "@/lib/algorithm/questionSelector";

// Extend Question type to include difficulty property
type Question = BaseQuestion & {
  difficulty?: string;
  year?: string | number;
};
import { TestCard } from "@/components/dashboard/TestCard";
import { SectionLoader } from "@/components/dashboard/Preloader";
import { TestExamCard } from "@/components/dashboard/TestExamCard";

interface Subject {
  code: string;
  name: string;
  subject: string;
  completed: boolean;
  score: number;
  color?: string;
  icon: string;
}

interface Exam {
  id: string;
  title: string;
  subject: string;
  subjectCode?: string;
  timeLimit: number;
  startTime?: string;
  endTime?: string;
  isCompleted: boolean;
  createdAt: string;
  score?: number;
  totalQuestions: number;
  timeTaken?: number;
  type?: string;
}

interface TestsLayoutProps {
  children: React.ReactNode;
  testType: "STANDARD" | "AI_PREDICTED" | "SIMULATION" | "KNOWLEDGE" | "SPEED";
  title: string;
  subtitle: string;
}

export const fetchSubjectQuestions = async (
  subjectCode: string,
): Promise<Question[]> => {
  try {
    const response = await fetch(`/api/exams/initialize/${subjectCode}`, {
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch questions: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`Error fetching ${subjectCode} questions:`, error);
    return [];
  }
};

export const getUserId = async (): Promise<string> => {
  const res = await fetchWithAutoRefresh("/api/witty-auth/check", {
    credentials: "include",
  });

  if (res.ok) {
    const data = await res.json();
    return data.userId;
  }

  throw new Error("Not authenticated");
};

export default function TestsLayout({
  children,
  testType,
  title,
  subtitle,
}: TestsLayoutProps) {
  const [activeTab, setActiveTab] = useState("test");
  const [subjects, setSubjects] = useState([
    {
      name: "Use of English",
      code: "ENG",
      color: "#F44336",
      progress: 85,
      topics: 40,
      icon: "🔤",
      id: "1acc6a9c-5d36-4822-a539-3789cb462c93",
    },
  ]);
  const [userExams, setUserExams] = useState<Exam[]>([
    {
      id: "cmm9uamsf003jpd7147pqz9xh",
      title: "Use of English Practice Test",
      subject: "Use of English",
      subjectCode: "ENG",
      timeLimit: 1200,
      startTime: "2026-03-02T23:58:46.436Z",
      endTime: "2026-03-03T01:58:46.436Z",
      isCompleted: false,
      createdAt: "2026-03-02T23:58:21.663Z",
      score: 0,
      timeTaken: 0,
      totalQuestions: 40,
      type: "STANDARD",
    },
  ]);
  const [isLoading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(false);
  const [examsLoading, setExamsLoading] = useState(false);
  const [time, setTime] = useState(30);
  const [examsId, setexamsId] = useState<any[]>([]);
  const [userId, setUserId] = useState("");

  console.log(subjects);

  // ==================== HELPER FUNCTIONS ====================



  // ==================== MAIN HANDLERS ====================

  const handleStartFullTest = async () => {
    window.location.href = "/take-exam/cmmfecp1h0069pducxfw2ges2/all";
  };

  const handleStartTest = async (subjectCode: string) => {
    setLoading(true);
    if (testType === "SPEED") {
      window.location.href = `/take-exam/cmmff45xh006apducvshy9px1/speed?sub=ENG&time=${time}`;
    } else {
      window.location.href = `/take-exam/cmmff45xh006apducvshy9px1?sub=ENG&time=${time}`;
    }
  };

  const handleContinueExam = (examId: string) => {
    window.location.href = `/take-exam/${examId}`;
  };

  const handleReviewExam = (examId: string) => {
    window.location.href = `/dashboard/results/${examId}`;
  };

  // ==================== DATA FETCHING ====================

  // ==================== FILTERS ====================

  const filteredExams = () => {
    console.log("userExam", userExams);
    switch (activeTab) {
      case "pending":
        return userExams.filter(
          (exam) => !exam.isCompleted && exam.type === testType,
        );
      case "completed":
        return userExams.filter(
          (exam) => exam.isCompleted && exam.type === testType,
        );
      default:
        return [];
    }
  };

  // ==================== EFFECTS ====================


  // ==================== RENDER ====================

  return (
    <div className="p-6 space-y-6">
      <DashboardHeader
        title={title}
        subtitle={subtitle}
        actionButton={
          <button
            disabled={isLoading}
            onClick={handleStartFullTest}
            className="px-6 py-3 rounded-lg flex font-semibold text-white hover:cursor-pointer"
            style={{ backgroundColor: isLoading ? "#648dfd" : "#3E6AE1" }}
          >
            {isLoading ? (
              <Loader color="#fff" />
            ) : (
              <FiPlay className="inline mr-2 mt-1" />
            )}
            Start Full {title}
          </button>
        }
      />

      {/* Tabs */}
      <div
        className="flex space-x-2 p-1 rounded-xl bg-opacity-10"
        style={{ backgroundColor: "rgba(62, 106, 225, 0.1)" }}
      >
        {["test", "pending", "completed"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-3 rounded-lg font-medium transition-colors ${
              activeTab === tab
                ? "text-white"
                : "text-opacity-70 hover:text-opacity-100"
            }`}
            style={{
              backgroundColor: activeTab === tab ? "#3E6AE1" : "transparent",
            }}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>
      <div className="flex space-x-2 p-1 rounded-xl bg-opacity-10">
        {testType === "SPEED" && (
          <select
            onChange={(e) => setTime(parseInt(e.target.value))}
            className="px-6 py-3 rounded-lg font-medium border border-green-500"
          >
            <option value={30}>30 secs</option>
            <option value={10}>10 secs</option>
            <option value={20}>20 secs</option>
            <option value={40}>40 secs</option>
            <option value={50}>50 secs</option>
            <option value={50}>60 secs</option>
          </select>
        )}
        {testType === "SPEED" && (
          <div className="text-md py-3">per question</div>
        )}
      </div>

      {pageLoading ? (
        <SectionLoader />
      ) : (
        <div>
          {/* Render different content based on active tab */}
          {activeTab === "test" ? (
            // Original test cards for starting new tests
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {subjects?.map((subject) => (
                <TestCard
                  key={subject.code}
                  subject={{
                    ...subject,
                    id: (subject as any).id ?? subject.code, // fallback to code if id not present
                    createdAt: (subject as any).createdAt ?? "",
                    updatedAt: (subject as any).updatedAt ?? "",
                  }}
                  testType={testType}
                  isLoading={isLoading}
                  onStartTest={() => handleStartTest(subject.code)}
                />
              ))}
            </div>
          ) : (
            // Pending or Completed exams list
            <div>
              {examsLoading ? (
                <div className="flex justify-center py-8">
                  <Loader />
                </div>
              ) : filteredExams().length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredExams().map((exam) => (
                    <TestExamCard
                      key={exam.id}
                      exam={exam}
                      testType={testType}
                      onContinue={
                        activeTab === "pending"
                          ? () => handleContinueExam(exam.id)
                          : undefined
                      }
                      onReview={
                        activeTab === "completed"
                          ? () => handleReviewExam(exam.id)
                          : undefined
                      }
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="text-4xl mb-4">
                    {activeTab === "pending" ? "📝" : "🏆"}
                  </div>
                  <h3 className="text-xl font-semibold mb-2">
                    {activeTab === "pending"
                      ? "No pending exams"
                      : "No completed exams"}
                  </h3>
                  <p className="text-gray-500 mb-6">
                    {activeTab === "pending"
                      ? "Start a new test to see it here!"
                      : "Complete a test to see your results here!"}
                  </p>
                  {activeTab === "pending" && (
                    <button
                      onClick={() => setActiveTab("test")}
                      className="px-6 py-2 rounded-lg font-medium text-white"
                      style={{ backgroundColor: "#3E6AE1" }}
                    >
                      Start a New Test
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {children}
        </div>
      )}
    </div>
  );
}
