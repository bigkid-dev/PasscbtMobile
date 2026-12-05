"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { UIQuestion, ExamWithQuestions } from "@/utils/types";
import QuestionTextEditor from "@/components/QuestionTextEditor";
import katex from "katex";
import "katex/dist/katex.min.css";
import { useParams } from "next/navigation";
import PagePreloader, { SectionLoader } from "@/components/dashboard/Preloader";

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

type examsIdType = {
  id: string;
  code: string;
};

export default function Solution() {
  const router = useRouter();
  const [allQuestions, setAllQuestions] = useState<
    Record<string, UIQuestion[]>
  >({});
  const [allExams, setAllExams] = useState<Record<string, ExamWithQuestions>>(
    {},
  );
  const [topics, setTopics] = useState<TopicType[]>([]);
  const [subjects, setSubjects] = useState<SubjectType[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<string>("");

  const [studentClass, setStudentClass] = useState<string>("JSS1");
  const [activeExam, setActiveExam] = useState<string>("");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [examsId, setExamsId] = useState<examsIdType[]>([]);
  const [answersPicked, setAnswersPicked] = useState<
    Record<string, Record<string, number>>
  >({});

  const params = useParams();
  const id = params.id as string;

  useEffect(() => {
    setLoading(true);
    const fetchData = async () => {
      try {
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
          const examsDataMap: Record<string, ExamWithQuestions> = {};
          const questionsMap: Record<string, UIQuestion[]> = {};
          const answersMap: Record<string, Record<string, number>> = {};

          for (let i = 0; i < examIdsList.length; i++) {
            const examRes = await fetch(`/api/exams/${examIdsList[i].id}`);
            if (!examRes.ok) {
              console.error(`Failed to load exam ${examIdsList[i].id}`);
              continue;
            }

            const examData = await examRes.json();
            console.log(`Exam ${examIdsList[i].id} data:`, examData);

            // Store exam data
            examsDataMap[examIdsList[i].id] = examData;

            // Store questions for this exam
            questionsMap[examIdsList[i].id] = examData.questions || [];

            // Parse answers for this exam
            const examAnswers = examData.answerPicked
              ? typeof examData.answerPicked === "string"
                ? JSON.parse(examData.answerPicked)
                : examData.answerPicked
              : {};

            answersMap[examIdsList[i].id] = examAnswers;
          }

          setAllExams(examsDataMap);
          setAllQuestions(questionsMap);
          setAnswersPicked(answersMap);

          // Set the first exam as active
          if (examIdsList.length > 0) {
            setActiveExam(examIdsList[0].id);
          }
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const isLatex = (text: string) => {
    const latexPattern = /\\[a-zA-Z]+\{[^}]*\}|\\[a-zA-Z]+/;
    return latexPattern.test(text);
  };

  const SafeKatexRenderer = ({ katexText }: { katexText: string }) => {
    // Decode HTML entities before passing to KaTeX
    const decodeHtmlEntities = (text: string) => {
      const entities: Record<string, string> = {
        "&gt;": ">",
        "&lt;": "<",
        "&amp;": "&",
        "&quot;": '"',
        "&#39;": "'",
        "&nbsp;": " ",
      };

      return text.replace(/&[a-z0-9#]+;/gi, (match) => {
        return entities[match] || match;
      });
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
            <div
              dangerouslySetInnerHTML={{
                __html: renderedEquation,
              }}
            />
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

  const handleQuestionChange = (value: any) => {
    setCurrentQuestion(value);
  };

  const calculateScore = (examId: string) => {
    const questions = allQuestions[examId] || [];
    const answers = answersPicked[examId] || {};

    let correctCount = 0;
    questions.forEach((question) => {
      const userAnswer = answers[question.id!];
      if (userAnswer !== undefined && userAnswer === question.correctAnswer) {
        correctCount++;
      }
    });

    return correctCount;
  };

  const switchExam = (examId: string) => {
    if (examId !== activeExam) {
      setActiveExam(examId);
      setCurrentQuestionIndex(0);
    }
  };

  const getProgressStats = (examId: string) => {
    const questions = allQuestions[examId] || [];
    const answers = answersPicked[examId] || {};
    const answeredCount = Object.keys(answers).length;
    const totalCount = questions.length;
    const correctCount = calculateScore(examId);

    return {
      answered: answeredCount,
      total: totalCount,
      correct: correctCount,
      percentage: totalCount > 0 ? (answeredCount / totalCount) * 100 : 0,
    };
  };

  const calculateOverallProgress = () => {
    let totalAnswered = 0;
    let totalQuestions = 0;
    let totalCorrect = 0;

    examsId.forEach((exam) => {
      const stats = getProgressStats(exam.id);
      totalAnswered += stats.answered;
      totalQuestions += stats.total;
      totalCorrect += stats.correct;
    });

    return {
      answered: totalAnswered,
      total: totalQuestions,
      correct: totalCorrect,
      percentage:
        totalQuestions > 0 ? (totalAnswered / totalQuestions) * 100 : 0,
    };
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-lg">Loading solutions...</div>
      </div>
    );
  }

  const overallProgress = calculateOverallProgress();
  const currentQuestions = allQuestions[activeExam] || [];
  const currentExam = allExams[activeExam];
  const currentAnswers = answersPicked[activeExam] || {};

  return (
    <div className="max-w-6xl mx-auto p-4">
      <PagePreloader loading={loading} />
      {/* Exam Selector Header */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <h2 className="text-sm font-semibold text-gray-700">Exams:</h2>
            <div className="flex flex-wrap gap-2">
              {examsId.map((exam) => {
                const isActive = activeExam === exam.id;
                const stats = getProgressStats(exam.id);

                return (
                  <button
                    key={exam.id}
                    onClick={() => switchExam(exam.id)}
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
                          : "bg-gray-300 text-gray-700"
                      }`}
                    >
                      {stats.correct}/{stats.total}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="mt-3 pt-2 border-t border-gray-100">
          <div className="flex justify-between items-center text-xs text-gray-600 mb-1">
            <span className="font-medium">Overall Progress</span>
            <span>
              {overallProgress.correct}/{overallProgress.total} correct
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-green-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${overallProgress.percentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Questions Display */}
      {currentQuestions.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">
              {currentExam?.title || `Exam Questions`} (
              {currentQuestions.length})
            </h2>
            <div className="flex gap-2">
              <div className="text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded">
                Score: {calculateScore(activeExam)} / {currentQuestions.length}
              </div>
            </div>
          </div>

          {currentQuestions.map((question, index) => {
            // Get the user's selected answer for this question (0-3 index)
            const userAnswer =
              currentAnswers[question.id!] !== undefined
                ? Number(currentAnswers[question.id!])
                : null;

            const isCorrect = userAnswer === question.correctAnswer;

            return (
              <div
                key={question.id || index}
                className="border border-gray-200 rounded-lg p-4 mb-4 hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span className="font-medium text-gray-900">
                        {index + 1}.
                      </span>

                      {/* Correctness indicator */}
                      {userAnswer !== null && (
                        <span
                          className={`text-xs px-2 py-1 rounded ${
                            isCorrect
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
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
                          Contains Diagram
                        </span>
                      )}
                    </div>

                    {/* Question text */}
                    <div className="text-gray-700 mb-2 whitespace-pre-wrap">
                      {question.text}
                    </div>

                    {/* Render SVG if present */}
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

                {/* Options */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm mb-3">
                  {question.options.map((option, optIndex) => {
                    const isSelectedByUser = userAnswer === optIndex;
                    const isCorrectAnswer = optIndex === question.correctAnswer;

                    let bgClass = "bg-gray-50";
                    let borderClass = "border-gray-200";
                    let textClass = "text-gray-800";
                    let badgeText = "";
                    let badgeColor = "";

                    if (isCorrectAnswer) {
                      bgClass = "bg-green-50";
                      borderClass = "border-green-200";
                      textClass = "text-green-800";
                      badgeText = "✓ Correct Answer";
                      badgeColor = "bg-green-100 text-green-600";
                    }

                    if (isSelectedByUser && !isCorrectAnswer) {
                      bgClass = "bg-red-50";
                      borderClass = "border-red-200";
                      textClass = "text-red-800";
                      badgeText = "✗ Your Answer";
                      badgeColor = "bg-red-100 text-red-600";
                    }

                    if (isSelectedByUser && isCorrectAnswer) {
                      badgeText = "✓ Your Answer (Correct)";
                    }

                    return (
                      <div
                        key={optIndex}
                        className={`p-3 rounded border ${bgClass} ${borderClass}`}
                      >
                        <div className="flex items-start">
                          <span className={`font-medium mr-2 ${textClass}`}>
                            {String.fromCharCode(65 + optIndex)}.
                          </span>
                          <span className={`flex-1 ${textClass}`}>
                            {option}
                          </span>
                          {badgeText && (
                            <span
                              className={`ml-2 text-xs font-semibold ${badgeColor} px-2 py-1 rounded whitespace-nowrap`}
                            >
                              {badgeText}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* User's answer summary */}
                {userAnswer !== null && (
                  <div
                    className={`mb-3 p-3 rounded ${
                      isCorrect
                        ? "bg-green-50 border border-green-200"
                        : "bg-red-50 border border-red-200"
                    }`}
                  >
                    <div className="flex items-center">
                      <span
                        className={`font-medium mr-2 ${
                          isCorrect ? "text-green-700" : "text-red-700"
                        }`}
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
                            {String.fromCharCode(65 + question.correctAnswer)}.
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                )}

                {/* Instruction */}
                {question.instruction && (
                  <div className="mb-3 p-2 bg-gray-50 border border-gray-200 rounded">
                    <span className="text-sm font-medium text-gray-600">
                      Instruction:{" "}
                    </span>
                    <span className="text-sm text-gray-700">
                      {question.instruction}
                    </span>
                  </div>
                )}

                {/* Explanation */}
                <div className="mt-3">
                  <h4 className="text-md font-semibold text-gray-800 mb-2">
                    Explanation:
                  </h4>
                  {question.explanation && isLatex(question.explanation) ? (
                    <SafeKatexRenderer katexText={question.explanation} />
                  ) : (
                    <div className="p-4 bg-blue-50 border border-blue-100 rounded text-sm">
                      <div className="text-gray-700 whitespace-pre-wrap">
                        {question.explanation || "No explanation provided."}
                      </div>
                    </div>
                  )}
                </div>

                {/* Fastest Solve / Quick Tip */}
                {question.fastestSolve && (
                  <div className="mt-3 p-3 bg-yellow-50 border border-yellow-100 rounded text-sm">
                    <span className="font-medium text-yellow-800">
                      💡 Quick Tip:{" "}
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

      {currentQuestions.length === 0 && !loading && (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <p className="text-gray-500">No questions found for this exam.</p>
        </div>
      )}
    </div>
  );
}
