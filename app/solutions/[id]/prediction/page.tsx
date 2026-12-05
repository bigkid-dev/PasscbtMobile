"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { UIQuestion, FormExam, ExamWithQuestions } from "@/utils/types";
import QuestionTextEditor from "@/components/QuestionTextEditor";
import katex from "katex";
import "katex/dist/katex.min.css";
import { useParams } from "next/navigation";
import PagePreloader from "@/components/dashboard/Preloader";
import {
  X,
  Crown,
  Check,
  Zap,
  Target,
  BarChart3,
  Clock,
  Gift,
} from "lucide-react";

interface SubjectType {
  id: string;
  order: number;
  title: string;
}

interface TopicType {
  id: string;
  title: string;
  subjectId?: string;
}

// Subscription Modal Component
function SubscriptionModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50  flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-300">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-30 md:top-16 right-4 z-10 text-gray-400 hover:text-white transition-colors bg-black/50 rounded-full p-1"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Modal Content */}
        <div className="bg-gradient-to-br from-[#0a0a0a] to-[#1a1a2e] rounded-2xl overflow-hidden border border-white/10">
          {/* Header */}
          <div className="text-center py-12 px-6 border-b border-white/10">
            <div className="inline-flex items-center justify-center p-3 bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 rounded-full mb-4">
              <Crown className="w-8 h-8 text-yellow-500" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">
              Unlock Your Full Potential
            </h2>
            <p className="text-gray-400 text-lg max-w-md mx-auto">
              Join thousands of students who have transformed their exam
              preparation with PassCBT
            </p>
          </div>

          {/* Benefits Grid */}
          <div className="px-6 py-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-green-500/10 rounded-lg">
                  <Check className="w-5 h-5 text-green-400" />
                </div>
                <div>
                  <h3 className="text-white font-semibold mb-1">
                    12,000+ Past Questions
                  </h3>
                  <p className="text-gray-400 text-sm">
                    WAEC, JAMB, Post-UTME, and more
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <Zap className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <h3 className="text-white font-semibold mb-1">
                    Timed Practice Mode
                  </h3>
                  <p className="text-gray-400 text-sm">
                    Simulate real exam conditions
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-purple-500/10 rounded-lg">
                  <Target className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <h3 className="text-white font-semibold mb-1">
                    Detailed Explanations
                  </h3>
                  <p className="text-gray-400 text-sm">
                    Learn why answers are right or wrong
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-orange-500/10 rounded-lg">
                  <BarChart3 className="w-5 h-5 text-orange-400" />
                </div>
                <div>
                  <h3 className="text-white font-semibold mb-1">
                    Performance Analytics
                  </h3>
                  <p className="text-gray-400 text-sm">
                    Track your progress over time
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-cyan-500/10 rounded-lg">
                  <Clock className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                  <h3 className="text-white font-semibold mb-1">
                    AI-Powered Predictions
                  </h3>
                  <p className="text-gray-400 text-sm">
                    2026 exam predictions included
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-pink-500/10 rounded-lg">
                  <Gift className="w-5 h-5 text-pink-400" />
                </div>
                <div>
                  <h3 className="text-white font-semibold mb-1">
                    3 Months Access
                  </h3>
                  <p className="text-gray-400 text-sm">All features included</p>
                </div>
              </div>
            </div>

            {/* Pricing Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {/* UTME Plan */}
              <div className="bg-white/5 rounded-xl p-6 border border-white/10 hover:border-white/20 transition-all">
                <h3 className="text-xl font-bold text-white mb-1">UTME</h3>
                <p className="text-gray-400 text-sm mb-4">3 Months Access</p>
                <div className="mb-4">
                  <span className="text-3xl font-bold text-white">₦2,000</span>
                  <span className="text-gray-400">/total</span>
                </div>
                <ul className="space-y-2 mb-6">
                  <li className="text-gray-300 text-sm flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-400" /> 4 Subjects
                  </li>
                  <li className="text-gray-300 text-sm flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-400" /> UTME Standard
                    Mock Exams
                  </li>
                  <li className="text-gray-300 text-sm flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-400" /> 2026
                    AI-Predicted UTME Exams
                  </li>
                  <li className="text-gray-300 text-sm flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-400" /> Personalized
                    Study Plan
                  </li>
                </ul>
                <a
                  href="https://passcbt.com/pricing"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full text-center py-3 rounded-lg bg-white/10 hover:bg-white/20 text-white font-medium transition-all"
                >
                  Choose Plan
                </a>
              </div>

              {/* UTME & WAEC Plan - Highlighted */}
              <div className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/10 rounded-xl p-6 border-2 border-yellow-500/50 relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-yellow-500 text-black text-xs font-bold px-3 py-1 rounded-bl-lg">
                  POPULAR
                </div>
                <h3 className="text-xl font-bold text-white mb-1">
                  UTME & WAEC
                </h3>
                <p className="text-gray-400 text-sm mb-4">6 Months Access</p>
                <div className="mb-4">
                  <span className="text-3xl font-bold text-white">₦5,000</span>
                  <span className="text-gray-400">/total</span>
                </div>
                <ul className="space-y-2 mb-6">
                  <li className="text-gray-300 text-sm flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-400" /> 9 Subjects
                  </li>
                  <li className="text-gray-300 text-sm flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-400" /> WAEC + UTME
                    Mock Exams
                  </li>
                  <li className="text-gray-300 text-sm flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-400" /> 2026
                    AI-Predicted Exams
                  </li>
                  <li className="text-gray-300 text-sm flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-400" /> Centralized
                    Study Plan
                  </li>
                </ul>
                <a
                  href="https://passcbt.com/pricing"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full text-center py-3 rounded-lg bg-yellow-500 hover:bg-yellow-600 text-black font-semibold transition-all"
                >
                  Get Started
                </a>
              </div>
            </div>

            <p className="text-center text-gray-500 text-xs">
              Instant access after payment · Bank transfer accepted · Cancel
              anytime
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Solution() {
  const router = useRouter();
  const [questions, setQuestions] = useState<UIQuestion[]>([]);
  const [topics, setTopics] = useState<TopicType[]>([]);
  const [subjects, setSubjects] = useState<SubjectType[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<string>("");
  const [exam, setExam] = useState<ExamWithQuestions>();
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const { id } = useParams();

  // Show modal after 60 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowModal(true);
    }, 60000); // 60 seconds

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/exam-mock/${id}`, {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        });

        const data = await res.json();
        console.log("data", data);
        setExam(data);
        setQuestions(data.questions);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const isLatex = (text: string) => {
    const latexPattern = /\\[a-zA-Z]+\{[^}]*\}|\\[a-zA-Z]+/;
    return latexPattern.test(text);
  };

  const SafeKatexRenderer = ({ katexText }: { katexText: string }) => {
    const decodeHtmlEntities = (text: string) => {
      const entities: Record<string, string> = {
        "&gt;": ">",
        "&lt;": "<",
        "&amp;": "&",
        "&quot;": '"',
        "&#39;": "'",
        "&nbsp;": " ",
      };
      return text.replace(
        /&[a-z0-9#]+;/gi,
        (match) => entities[match] || match,
      );
    };

    const cleanText = decodeHtmlEntities(katexText)
      .replace(/\\cdotp/g, " \\cdot ")
      .replace(/\\text{\s*\\cdotp\s*}/g, "\\text{⋅}")
      .replace(/\\text{\s*\\cdotp\s*([^}]+)}/g, "\\text{⋅$1}")
      .replace(
        /\\begin\{aligned\}([\s\S]*?)\\end\{aligned\}/g,
        (match, content) => `\\begin{aligned}${content}\\end{aligned}`,
      )
      .replace(/\\begin\{aligned\}/g, "\\begin{aligned}")
      .replace(/\\end\{aligned\}/g, "\\end{aligned}");

    try {
      const renderedEquation = katex.renderToString(cleanText, {
        displayMode: true,
        throwOnError: false,
        errorColor: "#cc0000",
      });

      return (
        <div className="math-container bg-gradient-to-br from-gray-50 to-white p-8 rounded-xl shadow-md border border-gray-300/50">
          <div className="katex-content overflow-x-auto">
            <div dangerouslySetInnerHTML={{ __html: renderedEquation }} />
          </div>
        </div>
      );
    } catch (error) {
      console.error("KaTeX rendering error:", error);
      return (
        <div className="text-red-500 p-4 border border-red-200 bg-red-50 rounded">
          Error rendering equation: {(error as Error).message}
          <pre className="mt-2 text-sm">{katexText.substring(0, 200)}...</pre>
        </div>
      );
    }
  };

  const SafeSvgRenderer = ({ svgHtml }: { svgHtml: string }) => {
    const decodeHtmlEntities = (html: string) => {
      const textArea = document.createElement("textarea");
      textArea.innerHTML = html;
      return textArea.value;
    };
    const sanitized = decodeHtmlEntities(svgHtml);
    return (
      <div
        className="svg-container bg-white p-4 border border-gray-200 rounded-md"
        dangerouslySetInnerHTML={{ __html: sanitized }}
      />
    );
  };

  const answersPicked = exam?.answerPicked
    ? typeof exam.answerPicked === "string"
      ? JSON.parse(exam.answerPicked)
      : exam.answerPicked
    : {};

  async function createExamOnClient(data: FormExam) {
    const payload = { ...data };
    const res = await fetch("/admin/api/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const errorData = await res.json();
      console.log(errorData.error, "error");
      throw new Error("Failed to save questions");
    }
    return res.json();
  }

  const saveQuestions = async () => {
    if (questions.length === 0) {
      alert("Please add at least one question.");
      return;
    }
    const payload: FormExam = {
      title: `Questions Batch ${new Date().toISOString().split("T")[0]}`,
      subject: "Chemistry",
      topic: "General",
      timeLimit: 0,
      isPublished: false,
      questions: questions,
      class: "",
      startTime: new Date().toISOString(),
      endTime: new Date().toISOString(),
    };
    try {
      await createExamOnClient(payload);
      alert(`${questions.length} questions saved successfully!`);
      setQuestions([]);
    } catch (error) {
      alert("Failed to save questions. Please try again.");
      console.error(error);
    }
  };

  const cancelOperation = () => {
    setCurrentQuestion("");
    setQuestions([]);
  };

  return (
    <>
      {/* Sticky Banner - Always visible at top */}
      <div className="fixed top-10 left-0 right-0 z-4000 bg-gradient-to-r from-green-500 to-green-600 text-black py-3 px-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Crown className="w-5 h-5" />
            <span className="font-medium text-sm sm:text-base">
              🎓 Unlock unlimited access to 12,000+ past questions with
              explanations
            </span>
          </div>
          <a
            href="https://passcbt.com/pricing"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-black text-white px-5 py-1.5 rounded-full text-sm font-semibold hover:bg-gray-900 transition-all flex items-center gap-2 shadow-md"
          >
            Subscribe Now <span className="text-yellow-400">₦2,000</span> →
          </a>
        </div>
      </div>

      {/* Main Content with padding for sticky banner */}
      <div className="max-w-6xl mx-auto pt-20 pb-10">
        <PagePreloader loading={loading} />
        {questions.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">
                Questions ({questions.length})
              </h2>
              <div className="flex gap-2">
                <div className="text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded">
                  score ({exam?.score} / {questions.length})
                </div>
              </div>
            </div>

            {questions.map((question, index) => {
              const userAnswer =
                answersPicked[question.id!] !== undefined
                  ? Number(answersPicked[question.id!])
                  : null;
              const isCorrect = userAnswer === question.correctAnswer;

              return (
                <div
                  key={index}
                  className="border border-gray-200 rounded-lg p-4 mb-4"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span className="font-medium text-gray-900">
                          {index + 1}.
                        </span>
                        {userAnswer !== null && (
                          <span
                            className={`text-xs px-2 py-1 rounded ${isCorrect ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
                          >
                            {isCorrect ? "✓ Correct" : "✗ Incorrect"}
                          </span>
                        )}
                        {question.year && (
                          <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                            Year: {question.year}
                          </span>
                        )}
                        {question.topicName && (
                          <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                            {question.topicName}
                          </span>
                        )}
                        {question.isCalc && (
                          <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                            Calculation
                          </span>
                        )}
                        {question.html && (
                          <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">
                            Contains SVG
                          </span>
                        )}
                      </div>
                      <p className="text-gray-700 mb-2">{question.text}</p>
                      {question.html && (
                        <div className="mt-3 mb-3">
                          <h4 className="text-sm font-medium text-gray-600 mb-2">
                            Diagram:
                          </h4>
                          <SafeSvgRenderer svgHtml={question.html} />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm mb-3">
                    {question.options.map((option, optIndex) => {
                      const isSelectedByUser = userAnswer === optIndex;
                      const isCorrectAnswer =
                        optIndex === question.correctAnswer;
                      let bgClass = "bg-gray-50";
                      let borderClass = "border-gray-200";
                      let textClass = "text-gray-800";
                      let badgeText = "";
                      let badgeColor = "";

                      if (isCorrectAnswer) {
                        bgClass = "bg-green-50";
                        borderClass = "border-green-200";
                        textClass = "text-green-800";
                        badgeText = "Correct Answer";
                        badgeColor = "bg-green-100 text-green-600";
                      }
                      if (isSelectedByUser && !isCorrectAnswer) {
                        bgClass = "bg-red-50";
                        borderClass = "border-red-200";
                        textClass = "text-red-800";
                        badgeText = "You Picked";
                        badgeColor = "bg-red-100 text-red-600";
                      }
                      if (isSelectedByUser && isCorrectAnswer) {
                        badgeText = "You Picked ✓";
                      }

                      return (
                        <div
                          key={optIndex}
                          className={`p-3 rounded border ${bgClass} ${borderClass}`}
                        >
                          <div className="flex items-center">
                            <span className={`font-medium mr-2 ${textClass}`}>
                              {String.fromCharCode(65 + optIndex)}.
                            </span>
                            <span className={textClass}>{option}</span>
                            {badgeText && (
                              <span
                                className={`ml-auto text-xs font-semibold ${badgeColor} px-2 py-1 rounded`}
                              >
                                {badgeText}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {userAnswer !== null && (
                    <div
                      className={`mb-3 p-3 rounded ${isCorrect ? "bg-green-50" : "bg-red-50"}`}
                    >
                      <div className="flex items-center">
                        <span
                          className={`font-medium mr-2 ${isCorrect ? "text-green-700" : "text-red-700"}`}
                        >
                          {isCorrect ? "✓" : "✗"}
                        </span>
                        <span
                          className={
                            isCorrect ? "text-green-700" : "text-red-700"
                          }
                        >
                          You selected option{" "}
                          {String.fromCharCode(65 + userAnswer)}.
                          {!isCorrect && (
                            <>
                              {" "}
                              The correct answer was option{" "}
                              {String.fromCharCode(65 + question.correctAnswer)}
                              .
                            </>
                          )}
                        </span>
                      </div>
                    </div>
                  )}

                  {question.instruction && (
                    <div className="mb-2">
                      <span className="text-sm font-medium text-gray-600">
                        Instruction:{" "}
                      </span>
                      <span className="text-sm text-gray-700">
                        {question.instruction}
                      </span>
                    </div>
                  )}

                  {isLatex(question.explanation!) ? (
                    <SafeKatexRenderer katexText={question.explanation!} />
                  ) : (
                    <div className="p-3 bg-blue-50 border border-blue-100 rounded text-sm mb-2">
                      <div className="font-medium text-blue-800 mb-1">
                        Explanation:
                      </div>
                      <div className="text-gray-700">
                        {question.explanation}
                      </div>
                    </div>
                  )}

                  {question.fastestSolve && (
                    <div className="p-2 bg-yellow-50 border border-yellow-100 rounded text-sm">
                      <span className="font-medium text-yellow-800">
                        Quick Tip:{" "}
                      </span>
                      <span className="text-gray-700">
                        {question.fastestSolve}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Subscription Modal */}
      <SubscriptionModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
      />
    </>
  );
}
