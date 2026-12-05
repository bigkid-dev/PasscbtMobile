"use client";

import { useState, useEffect } from "react";
import { FiPlay, FiChevronDown } from "react-icons/fi";
import { fetchWithAutoRefresh } from "@/lib/refreshClient";
import { syllabusList } from "@/lib/data";
import { Loader } from "@/components/Loader";
import {
  selectRandomQuestions,
  type Question as BaseQuestion,
  type SyllabusItem,
} from "@/lib/algorithm/questionSelector";
import { TestCard } from "@/components/dashboard/TestCard";
import { SectionLoader } from "@/components/dashboard/Preloader";
import { TestExamCard } from "@/components/dashboard/TestExamCard";
import useStore from "@/store/useStore";

type BoardType = "JAMB" | "WAEC" | "NECO" | "GCE" | "POST_UTME";

type Question = BaseQuestion & {
  difficulty?: string;
  year?: string | number;
  board?: BoardType;
};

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
  board?: BoardType;
  title: string;
  subtitle: string;
}

const BOARD_LABELS: Record<BoardType, string> = {
  JAMB: "JAMB",
  WAEC: "WAEC",
  NECO: "NECO",
  GCE: "GCE",
  POST_UTME: "Post-UTME",
};

const BOARD_COLORS: Record<BoardType, string> = {
  JAMB: "#3E6AE1",
  WAEC: "#10B981",
  NECO: "#F59E0B",
  GCE: "#8B5CF6",
  POST_UTME: "#EF4444",
};

// Cache
const CACHE_KEYS = {
  SUBJECTS: "cached_user_subjects",
  EXAMS: (testType: string, board: string) =>
    `cached_user_exams_${testType}_${board}`,
  SUBJECTS_EXPIRY: "subjects_cache_expiry",
  EXAMS_EXPIRY: (testType: string, board: string) =>
    `exams_cache_expiry_${testType}_${board}`,
};
const CACHE_DURATION = 5 * 60 * 1000;

const questionCache = new Map<string, { questions: Question[]; timestamp: number }>();
const questionTypeCache = new Map<string, Question[]>();
const CACHE_TTL = 5 * 60 * 1000;

export const fetchSubjectQuestions = async (
  subjectCode: string,
  board: BoardType = "JAMB",
): Promise<Question[]> => {
  try {
    const url = `/api/exams/initialize/${subjectCode}?board=${board}`;
    const response = await fetch(url, { credentials: "include" });
    if (!response.ok) throw new Error(`Failed to fetch: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error(`Error fetching ${subjectCode} questions:`, error);
    return [];
  }
};

const getCachedQuestions = async (
  subjectCode: string,
  board: BoardType,
): Promise<Question[]> => {
  const cacheKey = `${subjectCode}_${board}`;
  const cached = questionCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.questions;
  }
  const questions = await fetchSubjectQuestions(subjectCode, board);
  questionCache.set(cacheKey, { questions, timestamp: Date.now() });
  return questions;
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
  board: boardProp,
  title,
  subtitle,
}: TestsLayoutProps) {
  const [activeTab, setActiveTab] = useState("test");
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [userExams, setUserExams] = useState<Exam[]>([]);
  const [isLoading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(false);
  const [examsLoading, setExamsLoading] = useState(false);
  const [time, setTime] = useState(10);
  const [examsId, setexamsId] = useState<any[]>([]);
  const [progress, setProgress] = useState(0);
  const [progressStatus, setProgressStatus] = useState("");

  // Board selector — defaults to prop if provided, otherwise JAMB
  const [selectedBoard, setSelectedBoard] = useState<BoardType>(
    boardProp ?? "JAMB",
  );

  // Lock board if it was passed as a prop (WAEC page, NECO page etc)
  const boardLocked = !!boardProp;

  const userId = useStore((state) => state.userId);

  const isCacheValid = (expiryKey: string): boolean => {
    try {
      const v = localStorage.getItem(expiryKey);
      if (!v) return false;
      return Date.now() < parseInt(v);
    } catch {
      return false;
    }
  };

  const getCachedData = <T,>(key: string): T | null => {
    try {
      const v = localStorage.getItem(key);
      if (!v) return null;
      return JSON.parse(v) as T;
    } catch {
      return null;
    }
  };

  const cacheData = <T,>(key: string, expiryKey: string, data: T) => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      localStorage.setItem(
        expiryKey,
        (Date.now() + CACHE_DURATION).toString(),
      );
    } catch {}
  };

  const getQuestionsByTestType = (
    allQuestions: Question[],
    subjectCode: string,
    syllabus: SyllabusItem[],
    count: number,
    type: string,
  ): Question[] => {
    const filterKey = `${subjectCode}-${type}-${selectedBoard}`;

    switch (type) {
      case "SPEED":
        if (!questionTypeCache.has(filterKey)) {
          questionTypeCache.set(
            filterKey,
            allQuestions.filter((q) => q.difficulty === "Easy"),
          );
        }
        return selectRandomQuestions(questionTypeCache.get(filterKey)!, {
          count: Math.min(count, 20),
          syllabus,
          subject: subjectCode,
        });

      case "AI_PREDICTED":
        if (!questionTypeCache.has(filterKey)) {
          questionTypeCache.set(
            filterKey,
            allQuestions.filter(
              (q) =>
                q.year && Number(new Date(q.year).getFullYear()) >= 2025,
            ),
          );
        }
        return selectRandomQuestions(questionTypeCache.get(filterKey)!, {
          count,
          syllabus,
          subject: subjectCode,
        });

      case "SIMULATION":
        if (!questionTypeCache.has(filterKey)) {
          questionTypeCache.set(
            filterKey,
            allQuestions.filter(
              (q) =>
                q.difficulty === "Hard" || q.difficulty === "Advanced",
            ),
          );
        }
        return selectRandomQuestions(questionTypeCache.get(filterKey)!, {
          count,
          syllabus,
          subject: subjectCode,
        });

      default:
        return selectRandomQuestions(allQuestions, {
          count,
          syllabus,
          subject: subjectCode,
        });
    }
  };

  const handleStartFullTest = async () => {
    setLoading(true);
    setProgress(0);
    setProgressStatus("Initializing...");

    try {
      setProgressStatus("Fetching questions...");
      setProgress(15);

      const questionsPromises = subjects.map((s) =>
        getCachedQuestions(s.code, selectedBoard),
      );
      const allQuestionsResults = await Promise.all(questionsPromises);

      setProgressStatus("Creating exams...");
      setProgress(30);

      const concurrencyLimit = 3;
      const newExamIds = [];
      const totalSubjects = subjects.length;
      let completedSubjects = 0;

      for (let i = 0; i < subjects.length; i += concurrencyLimit) {
        const chunk = subjects.slice(i, i + concurrencyLimit);
        const chunkPromises = chunk.map(async (subject, index) => {
          const actualIndex = i + index;
          const allQuestions = allQuestionsResults[actualIndex];

          if (allQuestions.length === 0)
            throw new Error(`No questions available for ${subject.code}`);

          const syllabus = syllabusList[subject.code] || [];
          const count = subject.code === "ENG" ? 60 : 40;
          const selectedQuestions = getQuestionsByTestType(
            allQuestions,
            subject.code,
            syllabus,
            count,
            testType,
          );

          if (selectedQuestions.length === 0)
            throw new Error(
              `Could not select questions for ${subject.code}`,
            );

          const res = await fetch("/api/exams/create", {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              subject: subject.code,
              count: selectedQuestions.length,
              questions: selectedQuestions,
              userId,
              testType,
              board: selectedBoard,
            }),
          });

          const data = await res.json();
          if (!data.success)
            throw new Error(
              data.error || `Failed to create exam for ${subject.code}`,
            );

          completedSubjects++;
          setProgress(30 + (completedSubjects / totalSubjects) * 50);
          setProgressStatus(
            `Created exam for ${subject.code} (${completedSubjects}/${totalSubjects})`,
          );

          return { code: subject.code, id: data.examId };
        });

        const chunkResults = await Promise.all(chunkPromises);
        newExamIds.push(...chunkResults);
        setexamsId([...newExamIds]);
      }

      setProgressStatus("Creating combined exam...");
      setProgress(85);

      if (newExamIds.length > 0) {
        const res = await fetch("/api/exams/all", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId, examsId: newExamIds }),
        });

        setProgressStatus("Redirecting...");
        setProgress(95);

        const data = await res.json();
        if (res.ok) {
          setProgress(100);
          setTimeout(() => {
            window.location.href = `/take-exam/${data.examId}/all`;
          }, 500);
        }
      }
    } catch (error) {
      console.error("Error starting test:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Failed to start test. Please try again.",
      );
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  const handleStartTest = async (subjectCode: string) => {
    setLoading(true);
    setProgress(0);
    setProgressStatus("Starting test...");

    try {
      setProgressStatus("Fetching questions...");
      setProgress(20);

      const allQuestions = await getCachedQuestions(subjectCode, selectedBoard);

      if (allQuestions.length === 0) {
        alert(
          `No ${BOARD_LABELS[selectedBoard]} questions available for this subject`,
        );
        setLoading(false);
        return;
      }

      const syllabus = syllabusList[subjectCode] || [];
      const count = subjectCode === "ENG" ? 60 : 40;

      setProgressStatus("Selecting questions...");
      setProgress(50);

      const selectedQuestions = getQuestionsByTestType(
        allQuestions,
        subjectCode,
        syllabus,
        count,
        testType,
      );

      if (selectedQuestions.length === 0) {
        alert("Could not select questions for this test");
        setLoading(false);
        return;
      }

      setProgressStatus("Creating exam...");
      setProgress(75);

      const res = await fetch("/api/exams/create", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: subjectCode,
          count: selectedQuestions.length,
          questions: selectedQuestions,
          userId,
          testType,
          board: selectedBoard,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setProgressStatus("Redirecting...");
        setProgress(95);

        if (testType === "SPEED") {
          window.location.href = `/take-exam/${data.examId}/speed?sub=${subjectCode}&time=${time}&board=${selectedBoard}`;
        } else {
          window.location.href = `/take-exam/${data.examId}?sub=${subjectCode}&time=${time}&board=${selectedBoard}`;
        }
      } else {
        alert(data.error || "Failed to create exam");
        setLoading(false);
      }
    } catch (error) {
      console.error("Error starting test:", error);
      alert("Failed to start test. Please try again.");
      setLoading(false);
    }
  };

  const handleContinueExam = (examId: string) =>
    (window.location.href = `/take-exam/${examId}`);
  const handleReviewExam = (examId: string) =>
    (window.location.href = `/dashboard/results/${examId}`);

  const fetchUserExams = async (forceRefresh = false) => {
    setExamsLoading(true);
    try {
      const cacheKey = CACHE_KEYS.EXAMS(testType, selectedBoard);
      const expiryKey = CACHE_KEYS.EXAMS_EXPIRY(testType, selectedBoard);

      if (!forceRefresh && isCacheValid(expiryKey)) {
        const cached = getCachedData<Exam[]>(cacheKey);
        if (cached?.length) {
          setUserExams(cached);
          setExamsLoading(false);
          return;
        }
      }

      const uid = await getUserId();
      const response = await fetch(
        `/api/exams/user/${uid}?testType=${testType}&board=${selectedBoard}`,
      );

      if (response.ok) {
        const data = await response.json();
        setUserExams(data);
        cacheData(cacheKey, expiryKey, data);
      }
    } catch (error) {
      console.error("Error fetching user exams:", error);
    } finally {
      setExamsLoading(false);
    }
  };

  const fetchUserSubjects = async (forceRefresh = false) => {
    setPageLoading(true);
    try {
      if (!forceRefresh && isCacheValid(CACHE_KEYS.SUBJECTS_EXPIRY)) {
        const cached = getCachedData<Subject[]>(CACHE_KEYS.SUBJECTS);
        if (cached?.length) {
          setSubjects(cached);
          setPageLoading(false);
          return;
        }
      }

      const uid = await getUserId();
      const response = await fetch(`/api/users/info/${uid}`);

      if (response.ok) {
        const data = await response.json();
        setSubjects(data);
        cacheData(CACHE_KEYS.SUBJECTS, CACHE_KEYS.SUBJECTS_EXPIRY, data);
      }
    } catch (error) {
      console.error("Error fetching subjects:", error);
    } finally {
      setPageLoading(false);
    }
  };

  const filteredExams = () => {
    switch (activeTab) {
      case "pending":
        return userExams.filter((e) => !e.isCompleted && e.type === testType);
      case "completed":
        return userExams.filter((e) => e.isCompleted && e.type === testType);
      default:
        return [];
    }
  };

  // Reset cache when board changes
  useEffect(() => {
    questionCache.clear();
    questionTypeCache.clear();
  }, [selectedBoard]);

  useEffect(() => {
    fetchUserSubjects();
  }, []);

  useEffect(() => {
    if (activeTab === "pending" || activeTab === "completed") {
      fetchUserExams();
    }
  }, [activeTab, testType, selectedBoard]);

  const boardColor = BOARD_COLORS[selectedBoard];

  return (
    <div className="space-y-6">
      {/* Loading overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-8 max-w-md w-full mx-4">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Starting {title}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {progressStatus}
              </p>
            </div>
            <div className="mb-4">
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Progress
                </span>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {Math.round(progress)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
                <div
                  className="h-2.5 rounded-full transition-all duration-300 ease-out"
                  style={{ width: `${progress}%`, backgroundColor: boardColor }}
                />
              </div>
            </div>
            <div className="flex justify-center">
              <div
                className="animate-spin rounded-full h-8 w-8 border-b-2"
                style={{ borderColor: boardColor }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">{subtitle}</p>
        </div>
        <div className="flex gap-2">
          {testType !== "AI_PREDICTED" && (
            <button
              disabled={isLoading || subjects.length === 0}
              onClick={handleStartFullTest}
              className="px-6 py-3 rounded-lg flex items-center justify-center font-semibold text-white transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: boardColor }}
            >
              {isLoading ? (
                <>
                  <Loader color="#fff" />
                  <span className="ml-2">Loading...</span>
                </>
              ) : (
                <>
                  <FiPlay className="mr-2" />
                  Start Full {BOARD_LABELS[selectedBoard]} Test
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Board selector — only shown when not locked to a specific board page */}
      {!boardLocked && (
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
            Select exam board
          </p>
          <div className="flex flex-wrap gap-2">
            {(
              ["JAMB", "WAEC", "NECO", "GCE", "POST_UTME"] as BoardType[]
            ).map((b) => (
              <button
                key={b}
                onClick={() => setSelectedBoard(b)}
                className="px-5 py-2.5 rounded-xl font-semibold text-sm transition-all"
                style={{
                  backgroundColor:
                    selectedBoard === b
                      ? BOARD_COLORS[b]
                      : "rgba(255,255,255,0.06)",
                  color:
                    selectedBoard === b
                      ? "#fff"
                      : "rgba(255,255,255,0.6)",
                  border: `1.5px solid ${
                    selectedBoard === b
                      ? BOARD_COLORS[b]
                      : "rgba(255,255,255,0.1)"
                  }`,
                }}
              >
                {BOARD_LABELS[b]}
              </button>
            ))}
          </div>

          {/* Board info strip */}
          <div
            className="mt-3 px-4 py-2 rounded-lg text-sm"
            style={{
              backgroundColor: `${BOARD_COLORS[selectedBoard]}15`,
              borderLeft: `3px solid ${BOARD_COLORS[selectedBoard]}`,
              color: BOARD_COLORS[selectedBoard],
            }}
          >
            {boardInfoText[selectedBoard]}
          </div>
        </div>
      )}

      {/* Tabs + speed time selector */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div
          className="flex space-x-2 p-1 rounded-xl bg-opacity-10 w-fit"
          style={{ backgroundColor: `${boardColor}15` }}
        >
          {["test", "pending", "completed"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="px-6 py-3 rounded-lg font-medium transition-colors"
              style={{
                backgroundColor:
                  activeTab === tab ? boardColor : "transparent",
                color: activeTab === tab ? "#fff" : "rgba(255,255,255,0.6)",
              }}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {testType === "SPEED" && (
          <div className="flex items-center gap-3">
            <select
              onChange={(e) => setTime(parseInt(e.target.value))}
              className="px-4 py-2 rounded-lg border bg-transparent"
              style={{ borderColor: `${boardColor}50` }}
              disabled={isLoading}
            >
              {[10, 20, 30, 40, 50, 60].map((s) => (
                <option key={s} value={s}>
                  {s} secs
                </option>
              ))}
            </select>
            <span className="text-sm opacity-60">per question</span>
          </div>
        )}
      </div>

      {pageLoading ? (
        <SectionLoader />
      ) : (
        <div>
          {activeTab === "test" ? (
            subjects.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {subjects.map((subject) => (
                  <TestCard
                    key={subject.code}
                    subject={{
                      ...subject,
                      id: (subject as any).id ?? subject.code,
                      createdAt: (subject as any).createdAt ?? "",
                      updatedAt: (subject as any).updatedAt ?? "",
                    }}
                    testType={testType}
                    board={selectedBoard}
                    isLoading={isLoading}
                    onStartTest={() => handleStartTest(subject.code)}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-4xl mb-4">📚</div>
                <h3 className="text-xl font-semibold mb-2">
                  No subjects available
                </h3>
                <p className="text-gray-500">Please check back later</p>
              </div>
            )
          ) : (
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
                      style={{ backgroundColor: boardColor }}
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

const boardInfoText: Record<BoardType, string> = {
  JAMB:
    "JAMB UTME — 40 questions per subject (60 for English) · 2 hours total",
  WAEC:
    "WAEC SSCE — West African past questions from 1988 to present",
  NECO:
    "NECO SSCE — National Examinations Council questions from 1999 to present",
  GCE:
    "GCE — General Certificate of Education November/January series",
  POST_UTME:
    "Post-UTME — University screening tests, institution-specific practice",
};
