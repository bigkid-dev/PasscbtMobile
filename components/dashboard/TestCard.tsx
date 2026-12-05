"use client"
import { Subject } from "@prisma/client";
import { FiClock, FiBarChart, FiPlay } from "react-icons/fi";
import { SectionLoader } from "./Preloader";

interface ExtendedSubject extends Subject {
  color?: string;
  icon?: React.ReactNode;
  subject?: string;
  completed?: boolean;
  score?: number;
}

type BoardType = "JAMB" | "WAEC" | "NECO" | "GCE" | "POST_UTME"

const BOARD_COLORS: Record<BoardType, string> = {
  JAMB: "#3E6AE1",
  WAEC: "#10B981",
  NECO: "#F59E0B",
  GCE: "#8B5CF6",
  POST_UTME: "#EF4444",
}

interface TestCardProps {
  subject: ExtendedSubject;
  testType: string;
  board?: BoardType;
  isLoading: boolean;
  onStartTest: () => void;
}

export function TestCard({ subject, testType, board = "JAMB", isLoading, onStartTest }: TestCardProps) {
  const boardColor = BOARD_COLORS[board] || "#3E6AE1"
  const getTimeLimit = (code: string, type: string): string => {
    if (type === "speed") return "10";
    if (type === "compete") return "30";
    return code === "ENG" ? "60" : "20";
  };

  const getQuestionCount = (code: string, type: string): string => {
    if (type === "speed") return "20";
    if (type === "compete") return "50";
    return code === "ENG" ? "60" : "40";
  };

  return (
    <div
      className="rounded-2xl p-6 border border-opacity-20 hover:shadow-xl transition-all duration-300"
      style={{
        borderColor: subject.color ? subject.color : "#3E6AE1",
        backgroundColor: "rgba(255,255,255,0.05)",
      }}
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-semibold mb-2">{subject.name}</h3>
          <span
            className="px-3 py-1 rounded-full text-sm"
            style={{
              backgroundColor:
                subject.subject === "Science"
                  ? "rgba(62, 106, 225, 0.2)"
                  : "rgba(255, 77, 77, 0.2)",
              color: subject.subject === "Science" ? "#3E6AE1" : "#FF4D4D",
            }}
          >
            {subject.icon}
          </span>
        </div>
        {subject.completed && (
          <div className="text-right">
            <div
              className="text-2xl font-bold"
              style={{ color: "#10B981" }}
            >
              {subject.score}%
            </div>
            <div className="text-sm opacity-70">Score</div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between mt-6">
        <div className="flex items-center space-x-4">
          <div className="flex items-center">
            <FiClock className="mr-2 opacity-70" />
            <span>{getTimeLimit(subject.code, testType)} Mins</span>
          </div>
          <div className="flex items-center">
            <FiBarChart className="mr-2 opacity-70" />
            <span>{getQuestionCount(subject.code, testType)} Qs</span>
          </div>
        </div>

        <button
          onClick={onStartTest}
          disabled={isLoading}
          className={`px-6 py-2 rounded-lg font-medium text-white hover:cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`}
          style={{ backgroundColor: boardColor }}
        >
          {isLoading ? (
            <span className="flex items-center">
              <SectionLoader />
              Loading...
            </span>
          ) : (
            "Start Test"
          )}
        </button>
      </div>
    </div>
  );
}