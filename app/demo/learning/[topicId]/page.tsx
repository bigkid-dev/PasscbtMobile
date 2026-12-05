"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiChevronLeft,
  FiBookmark,
  FiVolume2,
  FiSun,
  FiMoon,
  FiCheckCircle,
  FiShare2,
} from "react-icons/fi";
import { CalculatorIcon } from "lucide-react";
import ReadingProgress from "@/components/learning/ReadingProgress";
import ReadingControls from "@/components/learning/ReadingControl";
import { marked } from "marked";

// Update type definitions to include calculations
interface Calculation {
  question: string;
  solution: string;
  answer: string;
  year?: string;
  questionNumber?: string;
}

interface NoteContent {
  id: string;
  content: string;
  summary: string;
  keyTerms: string; // This is a JSON string in your data
  examTips: string;
  memoryTrick: string;
  html: string | null;
  topicId: string;
  createdAt: string;
  updatedAt: string;
  subContent: NoteSubContent[];
  calculations?: Calculation[]; // Add calculations array
}

interface NoteSubContent {
  id: string;
  order: number;
  content: string;
  summary: string;
  keyTerms: string; // This is a JSON string in your data
  examTips: string;
  memoryTrick: string;
  html: string | null;
  type: string | null;
  subtopicId: string | null;
  createdAt: string;
  updatedAt: string;
  noteContentId: string;
}

// Helper function to parse keyTerms from JSON string to array
const parseKeyTerms = (keyTermsString: string): string[] => {
  try {
    return JSON.parse(keyTermsString);
  } catch (e) {
    console.error("Failed to parse keyTerms:", e);
    return [];
  }
};

const fixPercentSigns = (content: string): string => {
  if (!content) return content;

  return content.replace(/(\\\(.*?)(%)(.*?\\\))/g, "$1\\%$3");
};

// MathRenderer component using global MathJax from script
const MathRenderer = ({ content }: { content: string }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [htmlContent, setHtmlContent] = useState("");

  // Convert markdown to HTML first
  useEffect(() => {
    const convertMarkdown = async () => {
      const fixedContent = fixPercentSigns(content);
      const rendered = await marked(fixedContent);
      setHtmlContent(rendered);
    };
    convertMarkdown();
  }, [content]);

  // Then render MathJax using the global instance
  useEffect(() => {
    if (!containerRef.current || !htmlContent) return;

    // Set the HTML content
    containerRef.current.innerHTML = htmlContent;

    // Use global MathJax (loaded via script)
    const renderMath = () => {
      const MathJax = (window as any).MathJax as {
        typesetPromise: (elements: HTMLElement[]) => Promise<void>;
      };

      if (MathJax?.typesetPromise) {
        MathJax.typesetPromise([containerRef.current!]).catch((err: Error) =>
          console.error("MathJax error:", err),
        );
      } else {
        setTimeout(renderMath, 100);
      }
    };

    renderMath();
  }, [htmlContent]);

  return (
    <div
      ref={containerRef}
      className="math-content prose max-w-none overflow-x-auto"
      style={{
        fontSize: "clamp(0.875rem, 4vw, 1rem)",
      }}
    />
  );
};

const InlineMathRenderer = ({ content }: { content: string }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    containerRef.current.innerHTML = content;

    const renderMath = () => {
      const MathJax = (window as any).MathJax as {
        typesetPromise: (elements: (HTMLElement | null)[]) => Promise<void>;
      };

      if (MathJax?.typesetPromise) {
        MathJax.typesetPromise([containerRef.current]).catch((err: Error) =>
          console.error("MathJax typeset error:", err),
        );
      } else {
        setTimeout(renderMath, 100);
      }
    };

    renderMath();
  }, [content]);

  return <div ref={containerRef} className="inline-math overflow-x-auto" />;
};

const CalculationsSection = ({
  calculations,
  readingMode,
}: {
  calculations: Calculation[];
  readingMode: "day" | "night";
}) => {
  const [expandedQuestions, setExpandedQuestions] = useState<number[]>([]);

  const toggleQuestion = (index: number) => {
    setExpandedQuestions((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index],
    );
  };

  if (!calculations || calculations.length === 0) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="my-8 sm:my-12"
    >
      <div className="flex items-center mb-4 sm:mb-6">
        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-purple-500/20 flex items-center justify-center mr-2 sm:mr-3 flex-shrink-0">
          <CalculatorIcon className="text-purple-500 text-lg sm:text-xl" />
        </div>
        <h2 className="text-xl sm:text-2xl font-bold">Practice Calculations</h2>
      </div>

      <div className="space-y-3 sm:space-y-4">
        {calculations.length > 0 &&
          calculations.map((calc, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="rounded-xl overflow-hidden"
              style={{
                backgroundColor:
                  readingMode === "night"
                    ? "rgba(139, 92, 246, 0.1)"
                    : "rgba(139, 92, 246, 0.05)",
                border: "1px solid rgba(139, 92, 246, 0.2)",
              }}
            >
              {/* Question Header */}
              <div
                className="p-4 sm:p-5 cursor-pointer hover:bg-opacity-80 transition-all flex items-start justify-between"
                onClick={() => toggleQuestion(index)}
              >
                <div className="flex-1 min-w-0 pr-2">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className="px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium bg-purple-500/20 text-purple-500 whitespace-nowrap">
                      Q{calc.questionNumber || index + 1}{" "}
                      {calc.year && `(${calc.year})`}
                    </span>
                    {calc.year && (
                      <span className="text-xs sm:text-sm opacity-70">
                        JAMB {calc.year}
                      </span>
                    )}
                  </div>
                  <div className="text-base sm:text-lg font-medium break-words">
                    <InlineMathRenderer content={calc.question} />
                  </div>
                </div>
                <button className="ml-2 text-xl flex-shrink-0 w-6 h-6 flex items-center justify-center">
                  {expandedQuestions.includes(index) ? "−" : "+"}
                </button>
              </div>

              {/* Solution (Expandable) */}
              {expandedQuestions.includes(index) && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="border-t border-purple-500/20"
                >
                  <div className="p-4 sm:p-5 space-y-3 sm:space-y-4">
                    {/* Solution Steps */}
                    <div>
                      <h4 className="text-sm sm:text-md font-semibold mb-2 sm:mb-3 flex items-center">
                        <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-blue-500/20 flex items-center justify-center mr-2 text-xs sm:text-sm flex-shrink-0">
                          📝
                        </span>
                        Solution:
                      </h4>
                      <div
                        className="pl-4 sm:pl-8 space-y-2 overflow-x-auto"
                        style={{
                          borderLeft:
                            readingMode === "night"
                              ? "2px solid rgba(59, 130, 246, 0.3)"
                              : "2px solid rgba(59, 130, 246, 0.2)",
                        }}
                      >
                        <MathRenderer content={calc.solution} />
                      </div>
                    </div>

                    {/* Final Answer */}
                    <div className="mt-3 sm:mt-4 p-3 sm:p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                      <h4 className="text-sm sm:text-md font-semibold mb-2 flex items-center">
                        <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-green-500/20 flex items-center justify-center mr-2 text-xs sm:text-sm flex-shrink-0">
                          ✓
                        </span>
                        Answer:
                      </h4>
                      <div className="text-base sm:text-lg font-medium text-green-500 pl-4 sm:pl-8 overflow-x-auto">
                        <InlineMathRenderer content={calc.answer} />
                      </div>
                    </div>

                    {/* Common Mistakes Tip */}
                    <div className="mt-2 sm:mt-3 text-xs sm:text-sm opacity-70 italic">
                      💡 Common mistake: Students often forget to convert ratios
                      to percentages or misplace the decimal point.
                    </div>
                  </div>
                </motion.div>
              )}
            </motion.div>
          ))}
      </div>
    </motion.div>
  );
};

export default function TopicPage() {
  const params = useParams();
  const router = useRouter();
  const [readingMode, setReadingMode] = useState<"day" | "night">("night");
  const [fontSize, setFontSize] = useState(16);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [completedSections, setCompletedSections] = useState<string[]>([]);
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number | null>>(
    {},
  );
  const [note, setNote] = useState<NoteContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [isNavExpanded, setIsNavExpanded] = useState(false);

  const topicId = params.topicId as string;

  // Fetch data from your API
  useEffect(() => {
    const fetchNoteContent = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/notes?topicId=${topicId}`);
        const data = await res.json();
        console.log(data, "res");

        if (res.ok && data) {
          setNote(data);
        } else {
          console.error("Failed to fetch note content");
        }
      } catch (error) {
        console.error("Error loading note content:", error);
      } finally {
        setLoading(false);
      }
    };

    if (topicId) {
      fetchNoteContent();
    }
  }, [topicId]);

  // Combine main content and subContent for rendering with parsed keyTerms
  const allSections = useMemo(() => {
    if (!note) return [];

    const sections = [
      // Main note content as first section
      {
        id: note.id,
        type: "main",
        title: "Topic Overview",
        content: note.content,
        html: note.html,
        examTips: note.examTips,
        memoryTrick: note.memoryTrick,
        keyTerms: parseKeyTerms(note.keyTerms),
        order: 0,
        calculations: note.calculations,
      },
      // SubContent sections
      ...note.subContent.map((sub) => ({
        id: sub.id,
        type: sub.type || "section",
        title: sub.summary, // Use first part of summary as title
        content: sub.content,
        html: sub.html,
        examTips: sub.examTips,
        memoryTrick: sub.memoryTrick,
        keyTerms: parseKeyTerms(sub.keyTerms),
        order: sub.order,
        calculations: note.calculations,
      })),
    ].sort((a, b) => a.order - b.order);

    return sections;
  }, [note]);

  // Check for hash in URL on component mount
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (hash && allSections.length > 0) {
      const sectionIndex = allSections.findIndex(
        (section) => section.id === hash,
      );
      if (sectionIndex !== -1) {
        setCurrentSectionIndex(Math.max(0, sectionIndex));
        setTimeout(() => {
          const element = document.getElementById(`section-${sectionIndex}`);
          if (element) {
            element.scrollIntoView({ behavior: "smooth" });
          }
        }, 100);
      }
    }
  }, [allSections]);

  const toggleReadingMode = () => {
    setReadingMode((prev) => (prev === "day" ? "night" : "day"));
  };

  const markSectionComplete = (sectionId: string, index: number) => {
    if (!completedSections.includes(sectionId)) {
      setCompletedSections((prev) => [...prev, sectionId]);

      // Move to next section if not the last one
      if (index < allSections.length - 1) {
        let nextIndex = index + 1;
        setCurrentSectionIndex(nextIndex);
        window.history.pushState(null, "", `#${allSections[nextIndex].id}`);

        setTimeout(() => {
          const element = document.getElementById(`section-${nextIndex}`);
          if (element) {
            element.scrollIntoView({ behavior: "smooth" });
          }
        }, 100);
      }
    }
  };

  const handleQuizAnswer = (
    questionId: string,
    answerIndex: number,
    correctAnswer: number,
    sectionIndex: number,
  ) => {
    setQuizAnswers((prev) => ({
      ...prev,
      [questionId]: answerIndex,
    }));

    if (answerIndex === correctAnswer) {
      markSectionComplete(questionId, sectionIndex);
    }
  };

  // Get current visible sections
  const visibleSections = allSections.filter((section, index) => {
    if (completedSections.includes(section.id)) return true;
    if (index === currentSectionIndex) return true;
    return false;
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!note) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <p className="text-base sm:text-xl opacity-70">Note not found</p>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        readingMode === "night"
          ? "bg-gradient-to-br from-gray-900 to-black text-gray-100"
          : "bg-gradient-to-br from-blue-50 to-white text-gray-900"
      }`}
    >
      {/* Floating Navigation - Mobile Responsive */}
      <motion.nav
        className="fixed top-0 left-0 right-0 z-50 p-3 sm:p-6"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <button
            onClick={() => router.back()}
            className="flex items-center px-2 sm:px-4 py-2 sm:py-3 rounded-xl backdrop-blur-sm hover:scale-105 transition-all text-sm sm:text-base"
            style={{
              backgroundColor:
                readingMode === "night"
                  ? "rgba(255,255,255,0.1)"
                  : "rgba(0,0,0,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <FiChevronLeft className="mr-1 sm:mr-2 text-base sm:text-lg" />
            <span className="hidden xs:inline">Back</span>
            <span className="xs:hidden">←</span>
          </button>

          <div className="flex items-center space-x-1 sm:space-x-2">
            <ReadingControls
              fontSize={fontSize}
              onFontSizeChange={setFontSize}
              readingMode={readingMode}
              onReadingModeChange={toggleReadingMode}
              onBookmark={() => setIsBookmarked(!isBookmarked)}
              isBookmarked={isBookmarked}
            />
          </div>
        </div>
      </motion.nav>

      {/* Mobile Progress Bar - Sticky */}
      <div className="fixed top-14 sm:top-20 left-0 right-0 z-40 px-3 sm:px-6">
        <div
          className="backdrop-blur-sm rounded-lg p-2 sm:p-3"
          style={{
            backgroundColor:
              readingMode === "night"
                ? "rgba(0,0,0,0.8)"
                : "rgba(255,255,255,0.9)",
            border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <div className="flex justify-between text-xs sm:text-sm mb-1">
            <span>Progress</span>
            <span>
              {completedSections.length}/{allSections.length} sections
            </span>
          </div>
          <div className="h-1.5 sm:h-2 bg-gray-300 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 transition-all duration-300"
              style={{
                width: `${
                  (completedSections.length / allSections.length) * 100
                }%`,
              }}
            />
          </div>
        </div>
      </div>

      <div className="pt-28 sm:pt-32 pb-16 sm:pb-20 px-3 sm:px-6 max-w-4xl mx-auto">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 sm:mb-12"
        >
          <div className="flex flex-col sm:flex-row items-start justify-between mb-4 sm:mb-6">
            <div className="w-full">
              <span
                className="px-2 sm:px-4 py-1 sm:py-2 rounded-full text-xs sm:text-sm font-medium mb-2 sm:mb-3 inline-block"
                style={{
                  backgroundColor:
                    readingMode === "night"
                      ? "rgba(62, 106, 225, 0.2)"
                      : "rgba(62, 106, 225, 0.1)",
                  color: "#3E6AE1",
                }}
              >
                {note.topicId
                  ?.split("-")
                  .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                  .join(" ") || "Topic"}
              </span>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4 break-words">
                {note.id
                  .split("-")
                  .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                  .join(" ")}
              </h1>
              <p className="text-sm sm:text-base md:text-lg opacity-80 max-w-2xl">
                {note.summary}
              </p>

              <div className="flex flex-wrap items-center gap-3 sm:gap-6 text-xs sm:text-sm opacity-80 mt-3 sm:mt-4">
                <span className="flex items-center">
                  📚 {note.subContent.length} sections
                </span>
                <span className="flex items-center">
                  🔑 {parseKeyTerms(note.keyTerms).length} key terms
                </span>
                {note.calculations && note.calculations.length > 0 && (
                  <span className="flex items-center">
                    🧮 {note.calculations.length} practice questions
                  </span>
                )}
              </div>
            </div>
          </div>
        </motion.header>

        {/* Content */}
        <AnimatePresence>
          <motion.article
            className="space-y-6 sm:space-y-8 md:space-y-10"
            style={{ fontSize: `${fontSize}px` }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ staggerChildren: 0.1 }}
          >
            {visibleSections.map((section, index) => {
              const sectionGlobalIndex = allSections.findIndex(
                (s) => s.id === section.id,
              );
              const isCompleted = completedSections.includes(section.id);

              return (
                <motion.div
                  key={section.id}
                  id={`section-${sectionGlobalIndex}`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`p-4 sm:p-6 md:p-8 rounded-xl sm:rounded-2xl transition-all duration-300 ${
                    isCompleted
                      ? "ring-1 sm:ring-2 ring-green-500 ring-opacity-50"
                      : ""
                  }`}
                  style={{
                    backgroundColor:
                      readingMode === "night"
                        ? "rgba(255,255,255,0.03)"
                        : "rgba(0,0,0,0.02)",
                    border: "1px solid rgba(255,255,255,0.05)",
                  }}
                >
                  {/* Section Title */}
                  <h2 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4 break-words">
                    {section.title}
                  </h2>

                  {/* Main Content with MathJax support */}
                  {section.content && (
                    <div className="mb-4 sm:mb-6 overflow-x-auto">
                      <MathRenderer content={section.content} />
                    </div>
                  )}

                  {/* HTML Visual */}
                  {section.html && (
                    <div
                      className="my-4 sm:my-6 p-3 sm:p-4 rounded-xl text-gray-600 overflow-x-auto"
                      dangerouslySetInnerHTML={{ __html: section.html }}
                    />
                  )}

                  {/* Key Terms */}
                  {section.keyTerms && section.keyTerms.length > 0 && (
                    <div className="my-4 sm:my-6">
                      <h4 className="text-base sm:text-lg font-semibold mb-2 sm:mb-3 flex items-center">
                        🔑 Key Terms
                      </h4>
                      <div className="flex flex-wrap gap-1.5 sm:gap-2">
                        {section.keyTerms.map((term, idx) => (
                          <span
                            key={idx}
                            className="px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm break-words"
                            style={{
                              backgroundColor:
                                readingMode === "night"
                                  ? "rgba(62, 106, 225, 0.2)"
                                  : "rgba(62, 106, 225, 0.1)",
                            }}
                          >
                            {term}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Exam Tips with MathJax support */}
                  {section.examTips && section.examTips.length > 0 && (
                    <div
                      className="my-4 sm:my-6 p-4 sm:p-6 rounded-xl overflow-x-auto"
                      style={{
                        backgroundColor:
                          readingMode === "night"
                            ? "rgba(245, 158, 11, 0.1)"
                            : "rgba(245, 158, 11, 0.05)",
                        border: "1px solid rgba(245, 158, 11, 0.2)",
                      }}
                    >
                      <div className="flex items-center mb-2 sm:mb-3">
                        <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-yellow-500/20 flex items-center justify-center mr-2 sm:mr-3 flex-shrink-0">
                          <span className="text-yellow-500 text-sm sm:text-base">
                            💡
                          </span>
                        </div>
                        <h4 className="text-base sm:text-lg font-semibold">
                          Exam Tips
                        </h4>
                      </div>
                      <MathRenderer content={section.examTips} />
                    </div>
                  )}

                  {/* Memory Trick with MathJax support */}
                  {section.memoryTrick && section.memoryTrick.length > 0 && (
                    <div
                      className="my-4 sm:my-6 p-4 sm:p-6 rounded-xl overflow-x-auto"
                      style={{
                        backgroundColor:
                          readingMode === "night"
                            ? "rgba(16, 185, 129, 0.1)"
                            : "rgba(16, 185, 129, 0.05)",
                        border: "1px solid rgba(16, 185, 129, 0.2)",
                      }}
                    >
                      <div className="flex items-center mb-2 sm:mb-3">
                        <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-green-500/20 flex items-center justify-center mr-2 sm:mr-3 flex-shrink-0">
                          <span className="text-green-500 text-sm sm:text-base">
                            🧠
                          </span>
                        </div>
                        <h4 className="text-base sm:text-lg font-semibold">
                          Memory Trick
                        </h4>
                      </div>
                      <MathRenderer content={section.memoryTrick} />
                    </div>
                  )}

                  {/* Mark Complete Button */}
                  {!isCompleted && (
                    <button
                      onClick={() =>
                        markSectionComplete(section.id, sectionGlobalIndex)
                      }
                      className="mt-4 sm:mt-6 px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-medium hover:scale-105 transition-all text-sm sm:text-base w-full sm:w-auto"
                      style={{
                        backgroundColor: "#3E6AE1",
                        color: "white",
                      }}
                    >
                      ✓ Mark as Complete
                    </button>
                  )}
                </motion.div>
              );
            })}

            {/* Calculations Section - Rendered after all content sections */}
            {note.calculations && note.calculations.length > 0 && (
              <CalculationsSection
                calculations={note.calculations}
                readingMode={readingMode}
              />
            )}
          </motion.article>
        </AnimatePresence>

        {/* Completion Celebration - Mobile Responsive */}
        {completedSections.length === allSections.length && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="fixed bottom-4 right-4 sm:bottom-10 sm:right-10 left-4 sm:left-auto p-4 sm:p-6 rounded-xl sm:rounded-2xl text-center shadow-2xl"
            style={{
              background: "linear-gradient(135deg, #10B981, #34D399)",
              color: "white",
            }}
          >
            <div className="text-3xl sm:text-4xl mb-2 sm:mb-3">🎉</div>
            <h3 className="text-lg sm:text-xl font-bold">Topic Complete!</h3>
            <p className="mt-1 sm:mt-2 text-sm sm:text-base">
              You've mastered this topic
            </p>
          </motion.div>
        )}
      </div>

      {/* Background Particles - Hidden on mobile for performance */}
      <div className="hidden sm:block fixed inset-0 pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              width: `${Math.random() * 4 + 1}px`,
              height: `${Math.random() * 4 + 1}px`,
              backgroundColor:
                readingMode === "night"
                  ? "rgba(62, 106, 225, 0.3)"
                  : "rgba(102, 126, 234, 0.2)",
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -20, 0],
              opacity: [0.3, 0.8, 0.3],
            }}
            transition={{
              duration: Math.random() * 3 + 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>
    </div>
  );
}
