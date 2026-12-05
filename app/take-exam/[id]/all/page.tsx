"use client";
import { Clock2Icon } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Exam, ExamResult, CLASSES, ExamWithQuestions } from "@/utils/types";
import { storageUtils } from "@/utils/storage";
import {
  isExamActive,
  formatDuration,
  formatDateTime,
} from "@/utils/dateUtils";
import { useStudentStore } from "@/store/studentStore";
import { getDeviceId } from "@/utils/helpers";
import { LuClock11 } from "react-icons/lu";
import { fetchWithAutoRefresh } from "@/lib/refreshClient";
import { useSearchParams } from "next/navigation";
import { useParams } from "next/navigation";
import PagePreloader from "@/components/dashboard/Preloader";

type allExamsType = {
  [key: string]: any;
};

type examsIdType = {
  id: string;
  code: string;
};

// Cache key for exam state
const EXAM_CACHE_KEY = (examId: string) => `multi_exam_${examId}_state`;

interface CachedExamState {
  step: "select" | "exam" | "completed";
  selectedExam: allExamsType;
  availableExams: string[];
  activeExam: string;
  currentQuestionIndex: number;
  answers: Record<string, number>;
  timeLeft: number;
  examStartTime: number;
  showInstructions: boolean;
  examsId: examsIdType[];
  subjectProgress: Record<string, { answered: number; total: number }>;
  timestamp: number; // For cache invalidation
}

export default function TakeExamPage() {
  const router = useRouter();
  const [step, setStep] = useState<"select" | "exam" | "completed">("select");
  const [studentName, setStudentName] = useState("");
  const [studentClass, setStudentClass] = useState<string>("JSS1");
  const [selectedExam, setSelectedExam] = useState<allExamsType>({});
  const [availableExams, setAvailableExams] = useState<string[]>([]);
  const [activeExam, setActiveExam] = useState<string>("");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [examStartTime, setExamStartTime] = useState<number>(0);
  const [showInstructions, setShowInstructions] = useState(true);
  const student = useStudentStore((state) => state.student);
  const [loading, setLoading] = useState(true);
  const [examsId, setExamsId] = useState<examsIdType[]>([]);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [subjectProgress, setSubjectProgress] = useState<
    Record<string, { answered: number; total: number }>
  >({});
  const [subjectScores, setSubjectScores] = useState<
    Record<string, { score: number; total: number }>
  >({});
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [initialized, setInitialized] = useState(false);

  const params = useParams();
  const id = params.id as string;
  const search = useSearchParams();
  const sub = search.get("sub");

  // Load cached exam state on initial mount
  useEffect(() => {
    if (id && !initialized) {
      loadCachedExamState();
      setInitialized(true);
    }
  }, [id]);

  // Cache exam state whenever relevant state changes
  useEffect(() => {
    if (step !== "select" && Object.keys(selectedExam).length > 0 && id) {
      cacheExamState();
    }
  }, [
    step,
    selectedExam,
    activeExam,
    currentQuestionIndex,
    answers,
    timeLeft,
    examStartTime,
    showInstructions,
    examsId,
    subjectProgress,
    id,
  ]);

  // Clear cache when exam is completed
  useEffect(() => {
    if (step === "completed" && id) {
      localStorage.removeItem(EXAM_CACHE_KEY(id));
    }
  }, [step, id]);

  const cacheExamState = () => {
    if (!id) return;

    const cacheState: CachedExamState = {
      step,
      selectedExam,
      availableExams,
      activeExam,
      currentQuestionIndex,
      answers,
      timeLeft,
      examStartTime,
      showInstructions,
      examsId,
      subjectProgress,
      timestamp: Date.now(),
    };

    try {
      localStorage.setItem(EXAM_CACHE_KEY(id), JSON.stringify(cacheState));
      console.log("Multi-subject exam state cached successfully");
    } catch (error) {
      console.error("Failed to cache exam state:", error);
    }
  };

  const loadCachedExamState = () => {
    if (!id) return;

    try {
      const cached = localStorage.getItem(EXAM_CACHE_KEY(id));
      if (!cached) return;

      const parsedCache: CachedExamState = JSON.parse(cached);

      // Check if cache is still valid (e.g., not older than 24 hours)
      const cacheAge = Date.now() - parsedCache.timestamp;
      const MAX_CACHE_AGE = 24 * 60 * 60 * 1000; // 24 hours

      if (cacheAge > MAX_CACHE_AGE) {
        localStorage.removeItem(EXAM_CACHE_KEY(id));
        return;
      }

      // Restore state from cache
      setStep(parsedCache.step);
      setSelectedExam(parsedCache.selectedExam);
      setAvailableExams(parsedCache.availableExams);
      setActiveExam(parsedCache.activeExam);
      setCurrentQuestionIndex(parsedCache.currentQuestionIndex);
      setAnswers(parsedCache.answers);
      setTimeLeft(parsedCache.timeLeft);
      setExamStartTime(parsedCache.examStartTime);
      setShowInstructions(parsedCache.showInstructions);
      setExamsId(parsedCache.examsId);
      setSubjectProgress(parsedCache.subjectProgress);

      console.log("Multi-subject exam state restored from cache");
    } catch (error) {
      console.error("Failed to load cached exam state:", error);
      // Clear invalid cache
      localStorage.removeItem(EXAM_CACHE_KEY(id));
    }
  };

  async function loadExam() {
    try {
      setLoading(true);

      // Fetch the AllExam record that contains the list of exam IDs
      const res = await fetch(`/api/exams/all/${id}`);
      if (!res.ok) {
        console.error("Failed to load exam list");
        return;
      }

      const data = await res.json();
      console.log("AllExam data:", data);

      // Get the examsId array from the response
      const examIdsList = data.data?.examsId || [];
      setExamsId(examIdsList);

      if (examIdsList.length > 0) {
        const examDataMap: allExamsType = {};
        const availableCodes: string[] = [];
        const progress: Record<string, { answered: number; total: number }> =
          {};

        for (let i = 0; i < examIdsList.length; i++) {
          const examRes = await fetch(`/api/exams/${examIdsList[i].id}`);
          if (!examRes.ok) {
            console.error(`Failed to load exam ${examIdsList[i].id}`);
            continue;
          }

          const examData = await examRes.json();
          console.log(`Exam ${examIdsList[i].id} data:`, examData);

          // Store exam data with the exam ID as key
          examDataMap[examIdsList[i].id] = examData;
          availableCodes.push(examIdsList[i].code);

          // Initialize progress for this subject
          progress[examIdsList[i].id] = {
            answered: 0,
            total: examData.questions?.length || 0,
          };
        }

        setSelectedExam(examDataMap);
        setAvailableExams(availableCodes);
        setSubjectProgress(progress);

        // Set the first exam as active
        if (examIdsList.length > 0) {
          setActiveExam(examIdsList[0].id);
        }
      }
    } catch (err) {
      console.error("Error loading exam", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (id && !initialized) {
      loadExam();
    }
  }, [id, initialized]);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (step === "exam" && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            // Auto-submit all subjects when time runs out
            handleSubmitAllSubjects();
            return 0;
          }

          const newTimeLeft = prev - 1;

          if (prev % 60 === 0 && newTimeLeft < prev) {
            syncRemainingTime(newTimeLeft, id);
          }

          return newTimeLeft;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [step, timeLeft, id]);

  useEffect(() => {
    // Handle browser refresh/close
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      // Cache state before unload
      if (step !== "select" && Object.keys(selectedExam).length > 0) {
        cacheExamState();
      }
      e.preventDefault();
      alert("Refresh is not allowed on this page!");
      return "";
    };

    // Handle browser back/forward buttons
    const handlePopState = () => {
      alert(
        "Back/Forward navigation is not allowed on this page! until you finish exam",
      );
      window.history.pushState(null, "", window.location.href);
    };

    const handleClick = (e: MouseEvent) => {
      const link = (e.target as HTMLElement).closest("a");
      if (link && link.href && link.href.startsWith(window.location.origin)) {
        e.preventDefault();
        alert(
          "Navigation away from this page is not allowed! Until you finish exam",
        );
      }
    };

    window.history.pushState(null, "", window.location.href);
    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("popstate", handlePopState);
    document.addEventListener("click", handleClick);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("popstate", handlePopState);
      document.removeEventListener("click", handleClick);
    };
  }, [router, step, selectedExam]);

  // Update subject progress whenever answers change
  useEffect(() => {
    if (activeExam && selectedExam[activeExam]) {
      const examData = selectedExam[activeExam];
      let answeredCount = 0;

      examData.questions.forEach((question: any) => {
        if (answers[question.id] !== undefined) {
          answeredCount++;
        }
      });

      setSubjectProgress((prev) => ({
        ...prev,
        [activeExam]: {
          ...prev[activeExam],
          answered: answeredCount,
        },
      }));
    }
  }, [answers, activeExam, selectedExam]);

  const syncScore = async (score: number) => {
    try {
      await fetch("/api/exams/sync-score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          examId: id,
          score,
          answers,
        }),
      });
    } catch (error) {
      console.error("Failed to sync score:", error);
    }
  };

  const syncRemainingTime = async (
    remainingSeconds: number,
    examId: string,
  ) => {
    try {
      await fetch("/api/exams/sync-time", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          examId,
          remainingTime: remainingSeconds,
          timestamp: new Date().toISOString(),
        }),
      });
    } catch (error) {
      console.error("Failed to sync time:", error);
    }
  };

  const startExam = async () => {
    // Check if exam data is loaded
    if (!activeExam || !selectedExam[activeExam]) {
      alert("Please wait for exam to load");
      return;
    }
    setStep("exam");
    setTimeLeft(7200); // 120 minutes in seconds
    setExamStartTime(Date.now());
    setCurrentQuestionIndex(0);
    setAnswers({});
    setShowInstructions(true);

    // Clear any existing cache when starting fresh
    localStorage.removeItem(EXAM_CACHE_KEY(id));
  };

  const switchSubject = (examId: string) => {
    if (examId !== activeExam) {
      setActiveExam(examId);
      setCurrentQuestionIndex(0);
    }
  };

  const goToNextSubject = () => {
    const currentIndex = examsId.findIndex((e) => e.id === activeExam);
    if (currentIndex < examsId.length - 1) {
      // Move to next subject
      setActiveExam(examsId[currentIndex + 1].id);
      setCurrentQuestionIndex(0);
    }
  };

  const selectAnswer = (questionId: string, answerIndex: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answerIndex }));
  };

  const nextQuestion = () => {
    if (
      activeExam &&
      selectedExam[activeExam] &&
      currentQuestionIndex < selectedExam[activeExam].questions.length - 1
    ) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const previousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const calculateSubjectScore = (examId: string) => {
    if (!selectedExam[examId]) return { score: 0, total: 0 };

    const examData = selectedExam[examId];
    let score = 0;

    examData.questions.forEach((question: any) => {
      if (answers[question.id] === question.correctAnswer) {
        score++;
      }
    });

    return {
      score,
      total: examData.questions.length,
    };
  };

  const getSubjectAnswerSummary = (examId: string) => {
    if (!selectedExam[examId]) return {};

    const examData = selectedExam[examId];
    const subjectAnswers: Record<string, number> = {};

    examData.questions.forEach((question: any) => {
      if (answers[question.id] !== undefined) {
        subjectAnswers[question.id] = answers[question.id];
      }
    });

    return subjectAnswers;
  };

  const handleSubmitAllSubjects = () => {
    // Check if all subjects have at least one answer
    const unstartedSubjects = examsId.filter((exam) => {
      const progress = subjectProgress[exam.id];
      return !progress || progress.answered === 0;
    });

    if (unstartedSubjects.length > 0) {
      const subjectNames = unstartedSubjects.map((s) => s.code).join(", ");
      if (
        !window.confirm(
          `You haven't answered any questions in ${subjectNames}. Are you sure you want to submit?`,
        )
      ) {
        return;
      }
    }

    setShowSubmitModal(true);
  };

  const confirmSubmitAllSubjects = async () => {
    setShowSubmitModal(false);

    const timeTaken = Math.floor((Date.now() - examStartTime) / 1000);
    const scores: Record<string, { score: number; total: number }> = {};

    // Calculate scores for all subjects
    examsId.forEach((exam) => {
      const { score, total } = calculateSubjectScore(exam.id);
      scores[exam.id] = { score, total };
    });

    setSubjectScores(scores);

    // Submit all subjects
    for (const exam of examsId) {
      const examData = selectedExam[exam.id];
      const { score } = scores[exam.id];
      const subjectAnswers = getSubjectAnswerSummary(exam.id);

      try {
        await fetch("/api/results", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            examId: exam.id,
            studentId: studentName || "anonymous",
            studentClass,
            score,
            totalQuestions: examData.questions.length,
            timeTaken,
            answers: subjectAnswers,
          }),
        });
      } catch (err) {
        console.error(`Failed to submit ${exam.code}:`, err);
      }
    }

    // Calculate total score
    const totalScore = Object.values(scores).reduce(
      (sum, s) => sum + s.score,
      0,
    );
    const totalQuestions = Object.values(scores).reduce(
      (sum, s) => sum + s.total,
      0,
    );

    await syncScore(totalScore);
    setStep("completed");

    // Clear cache after successful submission
    if (id) {
      localStorage.removeItem(EXAM_CACHE_KEY(id));
    }
  };

  const getTotalScore = (): { totalScore: number; totalQuestions: number } => {
    let totalScore = 0;
    let totalQuestions = 0;

    examsId.forEach((exam) => {
      const { score, total } = calculateSubjectScore(exam.id);
      totalScore += score;
      totalQuestions += total;
    });

    return { totalScore, totalQuestions };
  };

  if (loading) {
    return <PagePreloader />;
  }

  if (step === "select") {
    // Show loading if no exam data
    if (!activeExam || !selectedExam[activeExam]) {
      return (
        <div className="w-full h-screen bg-[#006400] flex items-center justify-center">
          <div className="text-white text-2xl">Loading exam data...</div>
        </div>
      );
    }

    return (
      <div className="w-full h-screen bg-[#006400]">
        <div className="h-[70%] w-full">
          <h1 className="text-white text-center p-8 text-4xl font-bold mb-8">
            JOINT ADMISSION MATRICULATION BOARD
          </h1>
          <div className="w-full flex flex-col sm:flex-row sm:justify-between px-4 sm:px-8">
            <div className="text-gray-200 w-full sm:w-2/3 text-2xl sm:text-4xl font-semibold space-y-4 sm:space-x-8">
              <p className="shrink-0 p-4">Use of english - 60 questions</p>
              <p className="shrink-0 p-4">
                Other 3 subjects - 40 questions each
              </p>
            </div>
            <div className="text-white w-full sm:w-1/3 text-2xl sm:text-3xl font-semibold text-center sm:text-left">
              <p>Duration</p>
              <LuClock11 className="text-9xl text-gray-300 animate-spin-slow mx-auto sm:mx-0" />
              <p>120 minutes</p>
            </div>
          </div>

          <div className="h-[5%] w-full bg-gray-200"></div>

          <div className="h-[25%] flex flex-col sm:flex-row justify-center items-center p-8 w-full bg-[#27a761] space-y-4 sm:space-y-0 sm:space-x-8">
            <div className="w-32 h-8 text-gray-700 flex cursor-pointer justify-center items-center rounded bg-gray-300 hover:bg-gray-200">
              Instructions
            </div>
            <div
              onClick={startExam}
              className="w-44 h-8 mx-4 flex text-gray-200 hover:bg-blue-400 cursor-pointer justify-center items-center rounded bg-blue-500"
            >
              Proceed to Exam
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === "exam" && activeExam && selectedExam[activeExam]) {
    const examData = selectedExam[activeExam];
    const currentQuestion = examData.questions[currentQuestionIndex];
    const currentSubjectCode =
      examsId.find((e) => e.id === activeExam)?.code || "Unknown";
    const isLastQuestion =
      currentQuestionIndex === examData.questions.length - 1;

    // Calculate overall progress
    const totalAnswered = Object.values(subjectProgress).reduce(
      (sum, p) => sum + p.answered,
      0,
    );
    const totalQuestions = Object.values(subjectProgress).reduce(
      (sum, p) => sum + p.total,
      0,
    );
    const overallProgress =
      totalQuestions > 0 ? (totalAnswered / totalQuestions) * 100 : 0;

    return (
      <div className="w-full fixed inset-0 z-50 bg-gray-200 py-4 md:py-8 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 lg:px-6">
          {/* Subject Switcher and Submit Button */}
          <div className="bg-white rounded-lg shadow-md p-4 mb-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-4">
                <h2 className="text-sm font-semibold text-gray-700">
                  Subjects:
                </h2>
                <div className="flex flex-wrap gap-2">
                  {examsId.map((exam) => {
                    const progress = subjectProgress[exam.id];
                    const isActive = activeExam === exam.id;
                    const answered = progress?.answered || 0;
                    const total = progress?.total || 0;

                    return (
                      <button
                        key={exam.id}
                        onClick={() => switchSubject(exam.id)}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                          isActive
                            ? "bg-blue-500 text-white"
                            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                        }`}
                      >
                        <span>{exam.code}</span>
                        <span
                          className={`ml-2 text-xs px-1.5 py-0.5 rounded-full ${
                            isActive
                              ? "bg-white text-blue-500"
                              : answered === total && total > 0
                                ? "bg-green-500 text-white"
                                : answered > 0
                                  ? "bg-yellow-500 text-white"
                                  : "bg-gray-300 text-gray-700"
                          }`}
                        >
                          {answered}/{total}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={handleSubmitAllSubjects}
                  className="bg-green-600 hover:bg-green-700 text-white px-8 py-2.5 rounded-md text-sm font-bold transition-colors shadow-lg hover:shadow-xl flex items-center gap-2"
                >
                  <span>Submit</span>
                  {/* <span className="bg-white text-green-700 px-2 py-0.5 rounded-full text-xs font-bold">
                    {totalAnswered}/{totalQuestions}
                  </span> */}
                </button>
                <div className="text-sm font-medium text-red-600 whitespace-nowrap bg-red-50 px-3 py-2 rounded-md">
                  Time Left: {formatDuration(timeLeft)}
                </div>
              </div>
            </div>

            {/* Overall Progress Bar */}
            <div className="mt-3 pt-2 border-t border-gray-100">
              <div className="flex justify-between items-center text-xs text-gray-600 mb-1">
                <span className="font-medium">Overall Progress</span>
                <span>
                  {totalAnswered}/{totalQuestions} questions answered (
                  {Math.round(overallProgress)}%)
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${overallProgress}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-4 md:p-6 mb-4 md:mb-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
              <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-green-800 break-words">
                {currentSubjectCode} - {examData.title || "Exam"}
              </h1>
            </div>

            <div className="flex items-center justify-end mb-3">
              <button
                type="button"
                onClick={() => setShowInstructions((prev) => !prev)}
                className="text-xs sm:text-sm font-medium text-blue-600 hover:underline"
              >
                {showInstructions ? "Hide instructions" : "Show instructions"}
              </button>
            </div>

            {showInstructions && (
              <div>
                <h2 className="font-semibold text-gray-900 text-xs sm:text-sm">
                  Exam Instructions
                </h2>
                <div className="bg-blue-50 border border-blue-100 rounded-md p-3 md:p-4 mb-4 md:mb-5 text-xs sm:text-sm md:text-base text-gray-800">
                  <ul className="list-disc list-inside space-y-1">
                    <li>
                      This exam contains{" "}
                      <span className="font-semibold">
                        {examData.questions.length}
                      </span>{" "}
                      questions for {currentSubjectCode}.
                    </li>
                    <li>
                      Total of {totalQuestions} questions across{" "}
                      {examsId.length} subjects.
                    </li>
                    <li>
                      Read each question carefully and select the option that
                      best answers it.
                    </li>
                    <li>
                      Click on an option to select it. You can change your
                      answer any time before submitting.
                    </li>
                    <li>
                      Use the <span className="font-semibold">Previous</span>{" "}
                      and <span className="font-semibold">Next</span> buttons to
                      move between questions.
                    </li>
                    <li>
                      Use the{" "}
                      <span className="font-semibold">Subject Switcher</span> at
                      the top to switch between different subjects.
                    </li>
                    <li>
                      Click{" "}
                      <span className="font-semibold text-green-700">
                        Submit All Subjects
                      </span>{" "}
                      when you have completed all subjects.
                    </li>
                    <li>
                      The timer at the top shows how much time you have left.
                      When it runs out, all subjects will be submitted
                      automatically.
                    </li>
                  </ul>
                </div>
              </div>
            )}

            {currentQuestion.instruction && (
              <div className="mb-2">
                <span className="text-lg font-medium text-gray-600">
                  Instruction:{" "}
                </span>
                <span className="text-lg text-gray-700">
                  {currentQuestion.instruction}
                </span>
              </div>
            )}

            <div className="mb-6">
              <p className="text-xs sm:text-sm text-gray-600 mb-2">
                Question {currentQuestionIndex + 1} of{" "}
                {examData.questions.length}
              </p>
              <h2 className="text-base sm:text-lg md:text-xl font-medium text-gray-900 mb-4">
                {currentQuestion.text}
              </h2>

              <div className="space-y-3">
                {currentQuestion.options.map(
                  (option: string, index: number) => (
                    <label
                      key={index}
                      className="flex items-center cursor-pointer"
                    >
                      <span className="text-sm sm:text-base">
                        ({String.fromCharCode(65 + index)})
                      </span>
                      <input
                        type="radio"
                        name={`question-${currentQuestion.id}`}
                        value={index}
                        checked={answers[currentQuestion.id] === index}
                        onChange={() => selectAnswer(currentQuestion.id, index)}
                        className={`mx-2 sm:mx-3 h-4 w-4 sm:h-5 sm:w-5 cursor-pointer transition-all 
                duration-200 ease-in-out appearance-none rounded-full border-2
                border-gray-300 checked:border-green-500 checked:bg-green-500 
                focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 
                ${answers[currentQuestion.id] === index ? "ring-2 ring-green-500 ring-offset-1 sm:ring-offset-2" : ""}`}
                      />
                      <span className="text-sm sm:text-base break-words flex-1">
                        {option}
                      </span>
                    </label>
                  ),
                )}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-3 md:p-4">
            <h3 className="font-medium text-gray-900 mb-3 text-sm sm:text-base md:text-lg">
              Subject - {currentSubjectCode}
            </h3>
            <div className="flex items-center justify-between gap-2 md:gap-4">
              <button
                onClick={previousQuestion}
                disabled={currentQuestionIndex === 0}
                className="bg-gray-500 hover:bg-gray-600 disabled:bg-gray-300 text-white px-3 py-1.5 md:px-4 md:py-2 rounded-md transition-colors text-xs sm:text-sm whitespace-nowrap flex-shrink-0"
              >
                Previous
              </button>

              <div className="flex-1 overflow-x-auto px-1">
                <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 gap-1 min-w-max mx-auto">
                  {examData.questions.map((question: any, index: number) => (
                    <button
                      key={question.id}
                      onClick={() => setCurrentQuestionIndex(index)}
                      className={`w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 rounded text-xs font-medium transition-colors flex-shrink-0 ${
                        index === currentQuestionIndex
                          ? "bg-blue-500 text-white"
                          : answers[question.id] !== undefined
                            ? "bg-green-500 text-white"
                            : "bg-red-400 text-white hover:bg-gray-300"
                      }`}
                    >
                      {index + 1}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 flex-shrink-0">
                {!isLastQuestion ? (
                  <button
                    onClick={nextQuestion}
                    className="bg-green-500 hover:bg-green-600 text-white px-3 py-1.5 md:px-4 md:py-2 rounded-md transition-colors text-xs sm:text-sm whitespace-nowrap"
                  >
                    Next
                  </button>
                ) : (
                  <button
                    onClick={goToNextSubject}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1.5 md:px-4 md:py-2 rounded-md transition-colors text-xs sm:text-sm whitespace-nowrap flex items-center gap-1"
                  >
                    Go to Next Subject
                    <span className="text-lg">→</span>
                  </button>
                )}
              </div>
            </div>

            {/* Subject Progress Bar */}
            <div className="mt-4 pt-3 border-t border-gray-200">
              <div className="flex justify-between items-center text-xs text-gray-600 mb-1">
                <span>Progress - {currentSubjectCode}</span>
                <span>
                  {subjectProgress[activeExam]?.answered || 0}/
                  {examData.questions.length} answered
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{
                    width: `${((subjectProgress[activeExam]?.answered || 0) / examData.questions.length) * 100}%`,
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Submit Confirmation Modal */}
        {showSubmitModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <h3 className="text-xl font-bold mb-4">Submit All Subjects?</h3>

              <div className="space-y-3 mb-6">
                {examsId.map((exam) => {
                  const progress = subjectProgress[exam.id];
                  const answered = progress?.answered || 0;
                  const total = progress?.total || 0;
                  const percentage =
                    total > 0 ? Math.round((answered / total) * 100) : 0;

                  return (
                    <div
                      key={exam.id}
                      className="flex justify-between items-center"
                    >
                      <span className="font-medium">{exam.code}:</span>
                      <span
                        className={
                          answered === total
                            ? "text-green-600"
                            : answered > 0
                              ? "text-yellow-600"
                              : "text-red-600"
                        }
                      >
                        {answered}/{total} ({percentage}%)
                      </span>
                    </div>
                  );
                })}
              </div>

              <p className="text-gray-600 mb-6">
                Are you sure you want to submit all subjects? This action cannot
                be undone.
              </p>

              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowSubmitModal(false)}
                  className="px-4 py-2 bg-gray-300 hover:bg-gray-400 rounded-md transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmSubmitAllSubjects}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors"
                >
                  Submit All
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (step === "completed") {
    const { totalScore, totalQuestions } = getTotalScore();

    return (
      <div className="w-full min-h-screen bg-gray-200 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full">
          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Exam Completed!
            </h1>

            <div className="space-y-6 mb-6">
              {/* Overall Score */}
              <div className="text-lg">
                
                <span className="text-3xl font-bold text-blue-600">
                   {Math.round((totalScore / totalQuestions) * 100)}/400
                </span>
                <span className="text-gray-600 ml-2">
                  ({totalScore}/{totalQuestions})
                </span>
              </div>

              {/* Subject Breakdown */}
              <div className="border-t pt-4">
                <h3 className="font-semibold text-gray-900 mb-3">
                  Subject Breakdown
                </h3>
                <div className="space-y-2">
                  {examsId.map((exam) => {
                    const { score, total } = calculateSubjectScore(exam.id);
                    return (
                      <div
                        key={exam.id}
                        className="flex justify-between items-center text-sm"
                      >
                        <span className="font-medium">{exam.code}:</span>
                        <span
                          className={
                            score === total
                              ? "text-green-600 font-bold"
                              : "text-blue-600"
                          }
                        >
                          {score}/{total} ({Math.round((score / total) * 100)}%)
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="border-t pt-4">
                <h3 className="font-medium text-xs text-gray-900 mb-3">
                  Made with love by Logizon 💚
                </h3>
              </div>
            </div>

            <button
              onClick={() => router.push(`/solutions/${id}/all`)}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-md font-medium transition-colors"
            >
              View Solutions
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-screen bg-[#006400] flex items-center justify-center">
      <div className="text-white text-2xl">No exam found</div>
    </div>
  );
}
