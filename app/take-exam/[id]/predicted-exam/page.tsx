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
import { Trykker } from "next/font/google";
import { Loader } from "@/components/Loader";
import { Mail, Send, ArrowRight, X, CheckCircle } from "lucide-react";
import { FcSalesPerformance } from "react-icons/fc";
import { setFlagsFromString } from "v8";

// Cache key for exam state
const EXAM_CACHE_KEY = (examId: string) => `exam_${examId}_state`;

interface CachedExamState {
  step: "select" | "exam" | "completed";
  selectedExam: ExamWithQuestions | null;
  currentQuestionIndex: number;
  answers: Record<string, number>;
  timeLeft: number;
  examStartTime: number;
  showInstructions: boolean;
  timestamp: number; // For cache invalidation
  isEnglishExam: boolean;
}

// Email collection modal component
function EmailCollectionModal({
  isOpen,
  onComplete,
  examTitle,
  isLoading,
}: {
  isOpen: boolean;
  onComplete: (email: string) => void;
  examTitle: string;
  isLoading: boolean;
}) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [touched, setTouched] = useState(false);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) return "Email is required";
    if (!emailRegex.test(email)) return "Please enter a valid email address";
    return "";
  };

  const handleSubmit = (e: React.FormEvent) => {
    onComplete(email);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="relative w-full max-w-md animate-in zoom-in-95 duration-300">
        {/* Decorative gradient background */}
        <div className="absolute -inset-1 bg-gradient-to-r from-green-600 to-blue-600 rounded-2xl blur-xl opacity-30 animate-pulse"></div>

        <div className="relative bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Header with gradient */}
          <div className="bg-gradient-to-r from-green-600 to-green-700 px-6 py-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="bg-white/20 p-2 rounded-lg">
                  <Mail className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-xl font-bold text-white">Email Required</h2>
              </div>
              {/* Close button (disabled during loading) */}
            </div>
            <p className="text-green-100 text-sm mt-2">
              Please provide your email to continue with the exam
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            {/* Exam info */}
            <div className="mb-6 p-3 bg-green-50 rounded-lg border border-green-100">
              <p className="text-xs text-green-700 font-medium mb-1">
                Preparing for:
              </p>
              <p className="text-sm font-semibold text-green-900">
                {examTitle}
              </p>
            </div>

            {/* Email input */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (touched) setError(validateEmail(e.target.value));
                  }}
                  onBlur={() => {
                    setTouched(true);
                    setError(validateEmail(email));
                  }}
                  placeholder="you@example.com"
                  disabled={isLoading}
                  className={`w-full pl-10 pr-3 py-3 border rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-200 ${
                    error && touched
                      ? "border-red-500 focus:ring-red-500"
                      : "border-gray-300 focus:ring-green-500 focus:border-transparent"
                  }`}
                />
              </div>
              {error && touched && (
                <p className="mt-1 text-xs text-red-500 animate-in slide-in-from-top-1 duration-200">
                  {error}
                </p>
              )}
            </div>

            {/* Info note */}
            <div className="mb-6 text-xs text-gray-500 bg-gray-50 p-3 rounded-lg">
              <p>✓ We will send your exam results to this email</p>
              <p>✓ Make sure to check your spam if you did not get the mail</p>
              <p>✓ We have a surprise for you</p>
              <p>✓ We promise not to spam you</p>
            </div>

            {/* Submit button */}
            <button
              onClick={handleSubmit}
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold py-3 px-4 rounded-lg transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center space-x-2 shadow-lg"
            >
              {isLoading ? (
                <>
                  <Loader color="#fff" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <span>Continue to Exam</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function TakeExamPage() {
  const router = useRouter();
  const [step, setStep] = useState<"select" | "exam" | "completed">("select");
  const [studentName, setStudentName] = useState("");
  const [studentClass, setStudentClass] = useState<string>("JSS1");
  const [selectedExam, setSelectedExam] = useState<ExamWithQuestions | null>(
    null,
  );
  const [availableExams, setAvailableExams] = useState<Exam[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [examStartTime, setExamStartTime] = useState<number>(0);
  const [showInstructions, setShowInstructions] = useState(true);
  const student = useStudentStore((state) => state.student);
  const [loading, setLoading] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [subLoading, setSubLoading] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [isSavingEmail, setIsSavingEmail] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const params = useParams();
  const id = params.id as string;
  const search = useSearchParams();
  const sub = search.get("sub");

  // Determine if this is an English exam
  const isEnglishExam = sub === "ENG";

  // Set duration based on subject
  const getExamDuration = () => {
    return isEnglishExam ? 60 : 40; // 60 minutes for English, 40 for others
  };

  // Save email to backend
  const saveUserEmail = async (email: string) => {
    setIsSavingEmail(true);
    try {
      const response = await fetch("/api/email/save-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email,
        }),
      });

      if (response.ok) {
        localStorage.setItem(`exam_email_${id}`, email);
        setUserEmail(email);
        return true;
      }
      return false;
    } catch (error) {
      console.error("Failed to save email:", error);
      return false;
    } finally {
      setIsSavingEmail(false);
    }
  };

  const sendScore = async (email: string, score: number) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/email/after-exam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email,
          score: score,
        }),
      });

      if (response.ok) {
        setUserEmail(email);
        return true;
      }
      return false;
    } catch (error) {
      console.error("Failed to save email:", error);
      return false;
    } finally {
      router.push(`/solutions/${id}/prediction`);
      setIsLoading(false);
    }
  };

  // Check if email was already collected
  useEffect(() => {
    if (id) {
      const savedEmail = localStorage.getItem(`exam_email_${id}`);
      if (savedEmail) {
        setUserEmail(savedEmail);
        setShowEmailModal(false);
      } else {
        // Only show modal after exam is loaded and ready
        if (selectedExam && step === "select") {
          setShowEmailModal(true);
        }
      }
    }
  }, [id, selectedExam, step]);

  // Load cached exam state on initial mount
  useEffect(() => {
    if (id && !initialized) {
      loadCachedExamState();
      setInitialized(true);
    }
  }, [id]);

  // Cache exam state whenever relevant state changes
  useEffect(() => {
    if (step !== "select" && selectedExam && id) {
      cacheExamState();
    }
  }, [
    step,
    selectedExam,
    currentQuestionIndex,
    answers,
    timeLeft,
    examStartTime,
    showInstructions,
    id,
  ]);

  // Clear cache when exam is completed
  useEffect(() => {
    if (step === "completed" && id) {
      localStorage.removeItem(EXAM_CACHE_KEY(id));
    }
  }, [step, id]);

  const cacheExamState = () => {
    if (!selectedExam || !id) return;

    const cacheState: CachedExamState = {
      step,
      selectedExam,
      currentQuestionIndex,
      answers,
      timeLeft,
      examStartTime,
      showInstructions,
      timestamp: Date.now(),
      isEnglishExam,
    };

    try {
      localStorage.setItem(EXAM_CACHE_KEY(id), JSON.stringify(cacheState));
      console.log("Exam state cached successfully");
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
      setCurrentQuestionIndex(parsedCache.currentQuestionIndex);
      setAnswers(parsedCache.answers);
      setTimeLeft(parsedCache.timeLeft);
      setExamStartTime(parsedCache.examStartTime);
      setShowInstructions(parsedCache.showInstructions);

      console.log("Exam state restored from cache");
    } catch (error) {
      console.error("Failed to load cached exam state:", error);
      // Clear invalid cache
      localStorage.removeItem(EXAM_CACHE_KEY(id));
    }
  };

  useEffect(() => {
    // Handle browser refresh/close
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      // Cache state before unload
      if (step !== "select" && selectedExam) {
        cacheExamState();
      }
      e.preventDefault();
      return "";
    };

    // Handle browser back/forward buttons
    const handlePopState = () => {
      alert(
        "Back/Forward navigation is not allowed on this page! until you finish exam",
      );
      window.history.pushState(null, "", window.location.href);
    };

    window.history.pushState(null, "", window.location.href);
    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [router, step, selectedExam]);

  useEffect(() => {
    async function loadExam() {
      try {
        setLoading(true);

        // If we have cached exam data, use it instead of fetching
        if (selectedExam) {
          setLoading(false);
          return;
        }

        const res = await fetch(`/api/exam-mock/${id}`);
        if (!res.ok) {
          console.error("Failed to load exam");
          return;
        }

        const data = await res.json();
        console.log("Exam data:", data);
        setSelectedExam(data);
        setAvailableExams([data]);
      } catch (err) {
        console.error("Error loading exam", err);
      } finally {
        setLoading(false);
      }
    }

    if (id && !selectedExam) {
      loadExam();
    }
  }, [id, selectedExam]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    const lastSyncTime = Date.now();

    if (step === "exam" && timeLeft > 0) {
      interval = setInterval(() => {
        const now = Date.now();

        setTimeLeft((prev) => {
          if (prev <= 1) {
            submitExam();
            return 0;
          }

          const newTimeLeft = prev - 1;

          // Sync time periodically
          if (prev % 60 === 0 && newTimeLeft < prev) {
            syncRemainingTime(newTimeLeft, id);
          }

          return newTimeLeft;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [step, timeLeft, id]);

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
          email: userEmail, // Include email with score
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
      console.log(`Synced time: ${remainingSeconds} seconds remaining`);
    } catch (error) {
      console.error("Failed to sync time:", error);
    }
  };

  const startExam = async () => {
    if (!selectedExam) {
      alert("Please wait for exam to load");
      return;
    }

    // Ensure email is collected before starting
    if (!userEmail) {
      setShowEmailModal(true);
      return;
    }

    try {
      setStep("exam");
      // Set time based on subject - 60 mins for ENG, 40 mins for others
      const durationMinutes = getExamDuration();
      setTimeLeft(durationMinutes * 60); // Convert to seconds
      setExamStartTime(Date.now());
      setCurrentQuestionIndex(0);
      setAnswers({});
      setShowInstructions(true);
    } catch (e) {
      console.error(e);
      alert("Something went wrong");
    }
  };

  const handleEmailComplete = async (email: string) => {
    const success = await saveUserEmail(email);
    setShowEmailModal(false);
    startExam();
    if (success) {
      setShowEmailModal(false);

      startExam();
    } else {
      alert("Failed to save email. Please try again.");
    }
  };

  const selectAnswer = (questionId: string, answerIndex: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answerIndex }));
  };

  const nextQuestion = () => {
    if (
      selectedExam &&
      currentQuestionIndex < selectedExam.questions.length - 1
    ) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const previousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const submitExam = async () => {
    setSubLoading(true);
    if (!selectedExam) return;

    const timeTaken = Math.floor((Date.now() - examStartTime) / 1000);
    let score = 0;

    selectedExam.questions.forEach((question) => {
      if (answers[question.id] === question.correctAnswer) {
        score++;
      }
    });

    try {
      await syncScore(score);
      setStep("completed");
      // Clear cache after successful submission
      if (id) {
        localStorage.removeItem(EXAM_CACHE_KEY(id));
      }
    } catch (err) {
      alert("An error occurred while submitting your exam.");
    } finally {
      setSubLoading(false);
    }
  };

  const getResult = (): ExamResult | null => {
    if (!selectedExam) return null;

    let score = 0;
    selectedExam.questions.forEach((question) => {
      if (answers[question.id] === question.correctAnswer) {
        score++;
      }
    });

    return {
      id: "",
      studentId: studentName || "anonymous",
      examId: selectedExam.id,
      studentName,
      studentClass,
      score,
      totalQuestions: selectedExam.questions.length,
      answers,
      dateTaken: new Date().toISOString(),
      timeTaken: Math.floor((Date.now() - examStartTime) / 1000),
    };
  };

  if (loading) {
    return <PagePreloader />;
  }

  if (step === "select") {
    const durationMinutes = getExamDuration();
    const questionCount = isEnglishExam ? 60 : 40;

    return (
      <>
        <div
          style={{ overscrollBehavior: "contain" }}
          className="w-full h-screen bg-[#006400] "
        >
          <div className="h-[70%] w-full">
            <h1 className="text-white text-center p-8 text-4xl font-bold mb-8">
              JOINT ADMISSION MATRICULATION BOARD
            </h1>
            <div className="w-full flex flex-col sm:flex-row sm:justify-between px-4 sm:px-8">
              <div className="text-gray-200 w-full sm:w-2/3 text-2xl sm:text-4xl font-semibold space-y-4 sm:space-x-8">
                <p className="shrink-0 p-4">
                  {isEnglishExam ? (
                    <>Use of english - {questionCount} questions</>
                  ) : (
                    <>Subject - {questionCount} questions</>
                  )}
                </p>
                {!isEnglishExam && (
                  <p className="shrink-0 p-4">Use of english - 60 questions</p>
                )}
              </div>
              <div className="text-white w-full sm:w-1/3 text-2xl sm:text-3xl font-semibold text-center sm:text-left">
                <p>Duration</p>
                <LuClock11 className="text-9xl text-gray-300 animate-spin-slow mx-auto sm:mx-0" />
                <p>{durationMinutes} minutes</p>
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

        {/* Email Collection Modal */}
        <EmailCollectionModal
          isOpen={showEmailModal}
          onComplete={handleEmailComplete}
          examTitle={selectedExam?.title || "Exam"}
          isLoading={isSavingEmail}
        />
      </>
    );
  }

  if (step === "exam" && selectedExam) {
    const currentQuestion = selectedExam.questions[currentQuestionIndex];
    const durationMinutes = getExamDuration();

    return (
      <div className="w-full fixed inset-0 z-50 bg-gray-200 py-4 md:py-8 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 lg:px-6">
          <div className="bg-white rounded-lg shadow-md p-4 md:p-6 mb-4 md:mb-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
              <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-green-800 break-words">
                {selectedExam.title} {isEnglishExam ? "(English)" : "(Subject)"}
              </h1>
              <div className="text-sm md:text-lg font-medium text-red-600 whitespace-nowrap">
                Time Left: {formatDuration(timeLeft)} / {durationMinutes} min
              </div>
            </div>

            {/* Instructions header + toggle */}
            <div className="flex items-center justify-end mb-3">
              <button
                type="button"
                onClick={() => setShowInstructions((prev) => !prev)}
                className="text-xs sm:text-sm font-medium text-blue-600 hover:underline"
              >
                {showInstructions ? "Hide instructions" : "Show instructions"}
              </button>
            </div>

            {/* Instructions body */}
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
                        {selectedExam.questions.length}
                      </span>{" "}
                      questions.
                    </li>
                    <li>
                      You have{" "}
                      <span className="font-semibold">
                        {durationMinutes} minutes
                      </span>{" "}
                      to complete this exam.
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
                      <span className="font-semibold">Question Navigation</span>{" "}
                      grid below to jump directly to any question.
                    </li>
                    <li>
                      The timer at the top shows how much time you have left.
                      When it runs out, the exam may be submitted automatically.
                    </li>
                    <li>
                      Click <span className="font-semibold">Submit Exam</span>{" "}
                      when you are satisfied with your answers.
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
                {selectedExam.questions.length}
              </p>
              <h2 className="text-base sm:text-lg md:text-xl font-medium text-gray-900 mb-4">
                {currentQuestion.text}
              </h2>

              <div className="space-y-3">
                {Array.isArray(currentQuestion.options)
                  ? currentQuestion.options.map((option, index) => (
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
                          onChange={() =>
                            selectAnswer(currentQuestion.id, index)
                          }
                          className={`mx-2 sm:mx-3 h-4 w-4 sm:h-5 sm:w-5 cursor-pointer transition-all 
                    duration-200 ease-in-out appearance-none rounded-full border-2
                    border-gray-300 checked:border-green-500 checked:bg-green-500 
                    focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 
                    ${answers[currentQuestion.id] === index ? "ring-2 ring-green-500 ring-offset-1 sm:ring-offset-2" : ""}`}
                        />
                        <span className="text-sm sm:text-base break-words flex-1">
                          {typeof option === "string" ||
                          typeof option === "number"
                            ? option
                            : JSON.stringify(option)}
                        </span>
                      </label>
                    ))
                  : null}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-3 md:p-4">
            <h3 className="font-medium text-gray-900 mb-3 text-sm sm:text-base md:text-lg">
              Question Navigation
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
                  {selectedExam.questions.map((question, index) => (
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
                {currentQuestionIndex < selectedExam.questions.length - 1 ? (
                  <button
                    onClick={nextQuestion}
                    className="bg-green-500 hover:bg-green-600 text-white px-3 py-1.5 md:px-4 md:py-2 rounded-md transition-colors text-xs sm:text-sm whitespace-nowrap"
                  >
                    Next
                  </button>
                ) : (
                  <button
                    disabled={subLoading}
                    onClick={submitExam}
                    className="bg-green-500 hover:bg-green-600 text-white px-3 py-1.5 md:px-4 md:py-2 rounded-md transition-colors text-xs sm:text-sm whitespace-nowrap"
                  >
                    {subLoading ? <Loader color="#fff" /> : "Submit"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === "completed") {
    const result = getResult();
    return (
      <div className="w-full min-h-screen bg-gray-200 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full">
          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <div className="text-6xl mb-4">🎉</div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Exam Completed!
            </h1>

            {result && (
              <div className="space-y-4 mb-6">
                <div className="text-lg">
                  <span className="font-medium">Score: </span>
                  <span className="text-2xl font-bold text-blue-600">
                    {result.score}/{result.totalQuestions}
                  </span>
                  <span className="text-gray-600 ml-2">
                    ({Math.round((result.score / result.totalQuestions) * 100)}
                    %)
                  </span>
                </div>

                <div className="border-t pt-4">
                  <h3 className="font-medium text-xs text-gray-900 mb-3">
                    Made with love by Logizon 💚
                  </h3>
                </div>
              </div>
            )}

            <button
              onClick={() =>
                sendScore(
                  userEmail!,
                  Math.round((result!.score / result!.totalQuestions) * 100),
                )
              }
              className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold py-3 px-4 rounded-lg transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center space-x-2 shadow-lg"
            >
              {isLoading ? (
                <>
                  <Loader color="#fff" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <span>View Solutions</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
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
