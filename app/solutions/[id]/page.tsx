"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { UIQuestion, FormExam, ExamWithQuestions } from "@/utils/types";
import QuestionTextEditor from "@/components/QuestionTextEditor";
import katex from "katex";
import "katex/dist/katex.min.css";
import { useParams } from "next/navigation";
import PagePreloader from "@/components/dashboard/Preloader";
import { Copy, Download, Check } from "lucide-react";
import { toPng, toJpeg, toSvg } from "html-to-image";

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

export default function Solution() {
  const router = useRouter();
  const [questions, setQuestions] = useState<UIQuestion[]>([]);
  const [topics, setTopics] = useState<TopicType[]>([]);
  const [subjects, setSubjects] = useState<SubjectType[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<string>("");
  const [exam, setExam] = useState<ExamWithQuestions>();
  const [loading, setLoading] = useState(false);
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>(
    {},
  );
  const [downloadingStates, setDownloadingStates] = useState<{
    [key: string]: boolean;
  }>({});

  const { id } = useParams();

  // Check if running on =local development
  const isLocalDevelopment = true;

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/exams/${id}`, {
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

  const SafeKatexRenderer = ({
    katexText,
    questionId,
  }: {
    katexText: string;
    questionId?: string;
  }) => {
    const containerRef = useRef<HTMLDivElement>(null);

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

    const handleDownload = async (format: "png" | "jpeg" | "svg" = "png") => {
      if (!containerRef.current) return;

      setDownloadingStates((prev) => ({ ...prev, [questionId || ""]: true }));

      try {
        let dataUrl;
        switch (format) {
          case "jpeg":
            dataUrl = await toJpeg(containerRef.current, {
              quality: 0.95,
              backgroundColor: "#ffffff",
            });
            break;
          case "svg":
            dataUrl = await toSvg(containerRef.current, {
              backgroundColor: "#ffffff",
            });
            break;
          default:
            dataUrl = await toPng(containerRef.current, {
              quality: 1,
              backgroundColor: "#ffffff",
            });
        }

        const downloadLink = document.createElement("a");
        downloadLink.href = dataUrl;
        downloadLink.download = `equation_${questionId || Date.now()}.${format}`;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
      } catch (error) {
        console.error("Error downloading equation:", error);
      } finally {
        setDownloadingStates((prev) => ({
          ...prev,
          [questionId || ""]: false,
        }));
      }
    };

    try {
      const renderedEquation = katex.renderToString(cleanText, {
        displayMode: true,
        throwOnError: false,
        errorColor: "#cc0000",
      });

      return (
        <div className="math-container bg-gradient-to-br from-gray-50 to-white p-8 rounded-xl shadow-md border border-gray-300/50 relative group">
          <div ref={containerRef} className="katex-content overflow-x-auto">
            <div
              dangerouslySetInnerHTML={{
                __html: renderedEquation,
              }}
            />
          </div>
          {isLocalDevelopment && (
            <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => handleDownload("png")}
                disabled={downloadingStates[questionId || ""]}
                className="p-2 bg-white rounded-lg shadow-md hover:bg-gray-50 disabled:opacity-50"
                title="Download as PNG"
              >
                {downloadingStates[questionId || ""] ? (
                  <div className="w-4 h-4 border-2 border-gray-600 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Download className="w-4 h-4 text-gray-600" />
                )}
              </button>
            </div>
          )}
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
    const sanitized = decodeHtmlEntities(svgHtml);

    return (
      <div
        className="svg-container bg-white p-4 border border-gray-200 rounded-md"
        dangerouslySetInnerHTML={{ __html: sanitized }}
      />
    );
  };

  const handleCopy = async (text: string, copyId: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedStates({ ...copiedStates, [copyId]: true });
      setTimeout(() => {
        setCopiedStates({ ...copiedStates, [copyId]: false });
      }, 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  const handleQuestionChange = (value: any) => {
    setCurrentQuestion(value);
  };

  const answersPicked = exam?.answerPicked
    ? typeof exam.answerPicked === "string"
      ? JSON.parse(exam.answerPicked)
      : exam.answerPicked
    : {};

  async function createExamOnClient(data: FormExam) {
    const payload = {
      ...data,
    };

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
    <div className="max-w-6xl mx-auto">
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
                className="border border-gray-200 rounded-lg p-4 mb-4 relative group"
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-medium text-gray-900">
                        {index + 1}.
                      </span>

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
                          Contains SVG
                        </span>
                      )}
                    </div>

                    {/* Question text with copy button */}
                    <div className="relative">
                      <p className="text-gray-700 mb-2 pr-8">{question.text}</p>
                      {isLocalDevelopment && (
                        <button
                          onClick={() =>
                            handleCopy(question.text, `question-${question.id}`)
                          }
                          className="absolute top-0 right-0 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          title="Copy question text"
                        >
                          {copiedStates[`question-${question.id}`] ? (
                            <Check className="w-4 h-4 text-green-600" />
                          ) : (
                            <Copy className="w-4 h-4 text-gray-500 hover:text-gray-700" />
                          )}
                        </button>
                      )}
                    </div>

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
                        className={`p-3 rounded border ${bgClass} ${borderClass} relative group/option`}
                      >
                        <div className="flex items-center pr-8">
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

                        {/* Copy button for option */}
                        {isLocalDevelopment && (
                          <button
                            onClick={() =>
                              handleCopy(
                                option,
                                `option-${question.id}-${optIndex}`,
                              )
                            }
                            className="absolute top-2 right-2 p-1 opacity-0 group-hover/option:opacity-100 transition-opacity"
                            title="Copy option text"
                          >
                            {copiedStates[
                              `option-${question.id}-${optIndex}`
                            ] ? (
                              <Check className="w-3 h-3 text-green-600" />
                            ) : (
                              <Copy className="w-3 h-3 text-gray-400 hover:text-gray-600" />
                            )}
                          </button>
                        )}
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
                            {String.fromCharCode(65 + question.correctAnswer)}.
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                )}

                {question.instruction && (
                  <div className="mb-2 relative group/instruction">
                    <span className="text-sm font-medium text-gray-600">
                      Instruction:{" "}
                    </span>
                    <span className="text-sm text-gray-700">
                      {question.instruction}
                    </span>
                    {isLocalDevelopment && (
                      <button
                        onClick={() =>
                          handleCopy(
                            question.instruction!,
                            `instruction-${question.id}`,
                          )
                        }
                        className="absolute top-0 right-0 p-1 opacity-0 group-hover/instruction:opacity-100 transition-opacity"
                        title="Copy instruction"
                      >
                        {copiedStates[`instruction-${question.id}`] ? (
                          <Check className="w-3 h-3 text-green-600" />
                        ) : (
                          <Copy className="w-3 h-3 text-gray-400 hover:text-gray-600" />
                        )}
                      </button>
                    )}
                  </div>
                )}

                {/* Explanation section with copy/download functionality */}
                {question.explanation && (
                  <div className="relative">
                    {isLatex(question.explanation!) ? (
                      <SafeKatexRenderer
                        katexText={question.explanation!}
                        questionId={question.id}
                      />
                    ) : (
                      <div className="p-3 bg-blue-50 border border-blue-100 rounded text-sm mb-2 relative group/explanation">
                        <div className="font-medium text-blue-800 mb-1">
                          Explanation:
                        </div>
                        <div className="text-gray-700">
                          {question.explanation}
                        </div>
                        {isLocalDevelopment && (
                          <button
                            onClick={() =>
                              handleCopy(
                                question.explanation!,
                                `explanation-${question.id}`,
                              )
                            }
                            className="absolute top-2 right-2 p-1 opacity-0 group-hover/explanation:opacity-100 transition-opacity"
                            title="Copy explanation text"
                          >
                            {copiedStates[`explanation-${question.id}`] ? (
                              <Check className="w-4 h-4 text-green-600" />
                            ) : (
                              <Copy className="w-4 h-4 text-gray-500 hover:text-gray-700" />
                            )}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {question.fastestSolve && (
                  <div className="p-2 bg-yellow-50 border border-yellow-100 rounded text-sm relative group/fastest">
                    <span className="font-medium text-yellow-800">
                      Quick Tip:{" "}
                    </span>
                    <span className="text-gray-700">
                      {question.fastestSolve}
                    </span>
                    {isLocalDevelopment && (
                      <button
                        onClick={() =>
                          handleCopy(
                            question.fastestSolve!,
                            `fastest-${question.id}`,
                          )
                        }
                        className="absolute top-2 right-2 p-1 opacity-0 group-hover/fastest:opacity-100 transition-opacity"
                        title="Copy quick tip"
                      >
                        {copiedStates[`fastest-${question.id}`] ? (
                          <Check className="w-3 h-3 text-green-600" />
                        ) : (
                          <Copy className="w-3 h-3 text-gray-400 hover:text-gray-600" />
                        )}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
