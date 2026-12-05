import { FiPlay, FiEye, FiClock, FiBarChart } from "react-icons/fi";
import { formatDuration } from "@/utils/dateUtils";

interface TestExamCardProps {
  exam: {
    id: string;
    title: string;
    subject: string;
    timeLimit: number;
    startTime?: string;
    isCompleted: boolean;
    score?: number;
    totalQuestions: number;
    timeTaken?: number;
  };
  testType: string;
  onContinue?: () => void;
  onReview?: () => void;
}

export function TestExamCard({
  exam,
  testType,
  onContinue,
  onReview,
}: TestExamCardProps) {
  const getTimeDisplay = () => {
    if (exam.timeTaken) {
      return formatDuration(exam.timeTaken);
    }
    return `${exam.timeLimit / 60} mins`;
  };

  return (
    <div
      className="rounded-2xl p-4 sm:p-6 border border-opacity-20 hover:shadow-xl transition-all duration-300 w-full"
      style={{
        borderColor: "#3E6AE1",
        backgroundColor: "rgba(255,255,255,0.05)",
      }}
    >
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start mb-4 gap-4">
        <div className="flex-1 min-w-0">
          <h3 className="text-base sm:text-md font-semibold mb-2 line-clamp-2">
            {exam.title}
          </h3>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span
              className="px-3 py-1 rounded-full text-sm whitespace-nowrap"
              style={{
                backgroundColor: "rgba(62, 106, 225, 0.2)",
                color: "#3E6AE1",
              }}
            >
              {exam.subject}
            </span>
            {exam.startTime && (
              <span className="text-sm opacity-70 whitespace-nowrap">
                {new Date(exam.startTime).toLocaleDateString()}
              </span>
            )}
          </div>
          
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center">
              <FiClock className="mr-2 opacity-70 flex-shrink-0" />
              <span className="text-sm sm:text-base whitespace-nowrap">{getTimeDisplay()}</span>
            </div>
            <div className="flex items-center">
              <FiBarChart className="mr-2 opacity-70 flex-shrink-0" />
              <span className="text-sm sm:text-base whitespace-nowrap">{exam.totalQuestions} Qs</span>
            </div>
          </div>
        </div>

        {exam.isCompleted && exam.score !== undefined && (
          <div className="lg:text-right flex-shrink-0">
            <div className="text-2xl font-bold" style={{ color: "#10B981" }}>
              {Math.round((exam.score / exam.totalQuestions) * 100)}%
            </div>
            <div className="text-sm opacity-70">Score</div>
          </div>
        )}
      </div>

      <div className="flex justify-end mt-4 pt-4  border-opacity-20">
        {onContinue && !exam.isCompleted && (
          <button
            onClick={onContinue}
            className="px-4 sm:px-6 py-2 rounded-lg font-medium text-white flex items-center justify-center w-full sm:w-auto hover:cursor-pointer"
            style={{ backgroundColor: "#3E6AE1" }}
          >
            <FiPlay className="mr-2 flex-shrink-0" />
            Continue
          </button>
        )}
        {onReview && exam.isCompleted && (
          <button
            onClick={onReview}
            className="px-4 sm:px-6 py-2 rounded-lg font-medium text-white flex items-center justify-center w-full sm:w-auto hover:cursor-pointer"
            style={{ backgroundColor: "#10B981" }}
          >
            <FiEye className="mr-2 flex-shrink-0" />
            Review Results
          </button>
        )}
      </div>
    </div>
  );
}