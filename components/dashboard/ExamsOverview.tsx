import { motion, AnimatePresence } from "framer-motion";
import {
  FiCheckCircle,
  FiClock,
  FiCalendar,
  FiTrendingUp,
  FiBook,
  FiChevronRight,
  FiAlertCircle,
  FiBarChart2,
  FiTarget,
  FiPieChart,
  FiAward,
  FiFilter,
  FiRefreshCw,
} from "react-icons/fi";
import { useMemo, useState } from "react";
import {
  format,
  isToday,
  isPast,
  isFuture,
  parseISO,
  startOfDay,
  differenceInDays,
  differenceInHours,
} from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { subjectData } from "@/lib/data"; 

// Types
interface ExamResult {
  id: string;
  title: string;
  subject: string;
  subjectCode: string;
  timeLimit: number;
  startTime?: string;
  endTime?: string;
  isCompleted: boolean;
  createdAt: string;
  score: number;
  timeTaken: number;
  totalQuestions: number;
  type: string;
}

// Create a map for quick subject lookup
const subjectMap = subjectData.reduce((acc, subject) => {
  acc[subject.code] = subject;
  return acc;
}, {} as Record<string, typeof subjectData[0]>);

// Default color for subjects not found
const DEFAULT_COLOR = "#6B7280"; // Gray
const DEFAULT_ICON = "📚";

// Fetch exams function
const fetchUserExams = async (userId: string, testType?: string): Promise<ExamResult[]> => {
  const url = `/api/exams/user/${userId}${testType ? `?testType=${testType}` : ''}`;
  const response = await fetch(url);
  
  if (!response.ok) {
    throw new Error('Failed to fetch exams');
  }
  
  const data = await response.json();
  return data;
};

const EmptyExamsState = () => {
  const router = useRouter();
  
  return (
    <motion.div
      className="rounded-3xl p-12 relative overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        background: "linear-gradient(135deg, #0C0F15 0%, #171A20 100%)",
        border: "1px solid rgba(62, 106, 225, 0.2)",
      }}
    >
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-64 h-64 bg-blue-500 rounded-full filter blur-3xl" />
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-purple-500 rounded-full filter blur-3xl" />
      </div>

      <div className="relative z-10 flex flex-col items-center text-center">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#3E6AE1] to-[#667EEA] flex items-center justify-center mb-6">
          <FiBarChart2 className="text-4xl text-white" />
        </div>

        <h2 className="text-2xl font-bold text-white mb-3">No Exams Found</h2>
        <p className="text-gray-400 max-w-md mb-8">
          Start taking practice tests to see your results and track your progress here.
        </p>

        <motion.button
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#3E6AE1] to-[#667EEA] text-white font-medium flex items-center space-x-2 hover:shadow-lg hover:shadow-blue-500/25 transition-shadow"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => router.push('/practice-tests')}
        >
          <FiBook className="text-xl" />
          <span>Take Practice Test</span>
        </motion.button>
      </div>
    </motion.div>
  );
};

const LoadingState = () => (
  <motion.div
    className="rounded-3xl p-12 relative overflow-hidden"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    style={{
      background: "linear-gradient(135deg, #0C0F15 0%, #171A20 100%)",
      border: "1px solid rgba(62, 106, 225, 0.2)",
    }}
  >
    <div className="flex flex-col items-center justify-center space-y-4">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full"
      />
      <p className="text-gray-400">Loading your exam results...</p>
    </div>
  </motion.div>
);

const ErrorState = ({ error, refetch }: { error: Error; refetch: () => void }) => (
  <motion.div
    className="rounded-3xl p-12 relative overflow-hidden"
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    style={{
      background: "linear-gradient(135deg, #0C0F15 0%, #171A20 100%)",
      border: "1px solid rgba(239, 68, 68, 0.3)",
    }}
  >
    <div className="flex flex-col items-center text-center">
      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center mb-6">
        <FiAlertCircle className="text-4xl text-white" />
      </div>

      <h2 className="text-2xl font-bold text-white mb-3">Failed to Load Exams</h2>
      <p className="text-gray-400 max-w-md mb-8">{error.message}</p>

      <motion.button
        className="px-6 py-3 rounded-xl bg-gradient-to-r from-red-500 to-red-600 text-white font-medium flex items-center space-x-2 hover:shadow-lg hover:shadow-red-500/25 transition-shadow"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => refetch()}
      >
        <FiRefreshCw className="text-xl" />
        <span>Try Again</span>
      </motion.button>
    </div>
  </motion.div>
);

export const ExamResultsDashboard = ({ userId }: { userId: string }) => {
  const router = useRouter();
  const [selectedSubject, setSelectedSubject] = useState<string>("all");
  const [showAllCompleted, setShowAllCompleted] = useState(false);
  const [showAllUpcoming, setShowAllUpcoming] = useState(false);
  const ITEMS_PER_PAGE = 5;

  // Fetch exams data
  const { 
    data: exams = [], 
    isLoading, 
    error, 
    refetch 
  } = useQuery<ExamResult[]>({
    queryKey: ['user-exams', userId],
    queryFn: () => fetchUserExams(userId),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Process exam data
  const processedData = useMemo(() => {
    const now = new Date();
    
    // Filter by subject
    const filteredExams = selectedSubject === "all" 
      ? exams 
      : exams.filter(exam => exam.subjectCode === selectedSubject);

    // Categorize exams
    const completed = filteredExams
      .filter(exam => exam.isCompleted)
      .sort((a, b) => parseISO(b.createdAt).getTime() - parseISO(a.createdAt).getTime());

    const inProgress = filteredExams
      .filter(exam => !exam.isCompleted && exam.startTime && isPast(parseISO(exam.startTime)) && exam.endTime && isFuture(parseISO(exam.endTime)))
      .sort((a, b) => parseISO(a.startTime!).getTime() - parseISO(b.startTime!).getTime());

    const upcoming = filteredExams
      .filter(exam => !exam.isCompleted && exam.startTime && isFuture(parseISO(exam.startTime)))
      .sort((a, b) => parseISO(a.startTime!).getTime() - parseISO(b.startTime!).getTime());

    const expired = filteredExams
      .filter(exam => !exam.isCompleted && exam.endTime && isPast(parseISO(exam.endTime)))
      .sort((a, b) => parseISO(b.endTime!).getTime() - parseISO(a.endTime!).getTime());

    // Calculate statistics
    const totalExams = filteredExams.length;
    const totalCompleted = completed.length;
    const averageScore = completed.length > 0 
      ? Math.round(completed.reduce((acc, exam) => acc + (exam.score / exam.totalQuestions * 100), 0) / completed.length) 
      : 0;
    
    const bestScore = completed.length > 0
      ? Math.max(...completed.map(exam => (exam.score / exam.totalQuestions * 100)))
      : 0;

    const totalTimeSpent = completed.reduce((acc, exam) => acc + exam.timeTaken, 0);
    const averageTimePerExam = completed.length > 0 
      ? Math.round(totalTimeSpent / completed.length / 60) 
      : 0;

    // Subject performance - using subjectData colors
    const subjectPerformance = exams.reduce((acc, exam) => {
      if (exam.isCompleted && exam.totalQuestions > 0) {
        const percentage = (exam.score / exam.totalQuestions) * 100;
        const subject = subjectMap[exam.subjectCode] || { name: exam.subject, color: DEFAULT_COLOR };
        if (!acc[exam.subjectCode] || acc[exam.subjectCode].score < percentage) {
          acc[exam.subjectCode] = {
            score: Math.round(percentage),
            name: subject.name,
            color: subject.color,
            icon: subject.icon || DEFAULT_ICON
          };
        }
      }
      return acc;
    }, {} as Record<string, { score: number; name: string; color: string; icon: string }>);

    // Find best subject
    const bestSubjectEntry = Object.entries(subjectPerformance).sort(([, a], [, b]) => b.score - a.score)[0];
    const bestSubject = bestSubjectEntry ? {
      code: bestSubjectEntry[0],
      ...bestSubjectEntry[1]
    } : null;

    // Pagination
    const paginatedCompleted = showAllCompleted ? completed : completed.slice(0, ITEMS_PER_PAGE);
    const paginatedUpcoming = showAllUpcoming ? upcoming : upcoming.slice(0, ITEMS_PER_PAGE);

    return {
      completed: paginatedCompleted,
      allCompleted: completed,
      hasMoreCompleted: completed.length > paginatedCompleted.length,
      inProgress,
      upcoming: paginatedUpcoming,
      allUpcoming: upcoming,
      hasMoreUpcoming: upcoming.length > paginatedUpcoming.length,
      expired,
      totalExams,
      totalCompleted,
      averageScore,
      bestScore,
      averageTimePerExam,
      subjectPerformance,
      bestSubject,
    };
  }, [exams, selectedSubject, showAllCompleted, showAllUpcoming]);

  // Get unique subjects for filter from subjectData
  const subjects = useMemo(() => {
    return subjectData.map(subject => ({
      code: subject.code,
      name: subject.name,
      color: subject.color
    }));
  }, []);

  // Stats Card Component
  const StatCard = ({ icon: Icon, label, value, subtext, gradient }: any) => (
    <motion.div
      className="rounded-2xl p-5 relative overflow-hidden"
      style={{
        background: "linear-gradient(135deg, #0C0F15 0%, #171A20 100%)",
        border: "1px solid rgba(62, 106, 225, 0.2)",
      }}
      whileHover={{ y: -2 }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-400 text-sm mb-1">{label}</p>
          <p className="text-3xl font-bold text-white">{value}</p>
          {subtext && <p className="text-xs text-gray-500 mt-1">{subtext}</p>}
        </div>
        <div
          className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center`}
        >
          <Icon className="text-white text-xl" />
        </div>
      </div>
    </motion.div>
  );

  // Exam Card Component
  const ExamCard = ({ exam, type }: { exam: ExamResult; type: 'completed' | 'in-progress' | 'upcoming' | 'expired' }) => {
    const getTypeStyles = () => {
      switch (type) {
        case 'expired':
          return {
            border: "1px solid rgba(239, 68, 68, 0.3)",
            gradient: "from-red-500/10 to-transparent",
            icon: <FiAlertCircle className="text-red-500" />,
          };
        case 'in-progress':
          return {
            border: "1px solid rgba(62, 106, 225, 0.3)",
            gradient: "from-blue-500/10 to-transparent",
            icon: <FiClock className="text-blue-500" />,
          };
        case 'upcoming':
          return {
            border: "1px solid rgba(245, 158, 11, 0.3)",
            gradient: "from-orange-500/10 to-transparent",
            icon: <FiCalendar className="text-orange-500" />,
          };
        default:
          return {
            border: "1px solid rgba(16, 185, 129, 0.3)",
            gradient: "from-green-500/10 to-transparent",
            icon: <FiCheckCircle className="text-green-500" />,
          };
      }
    };

    const styles = getTypeStyles();
    const subject = subjectMap[exam.subjectCode] || { 
      color: DEFAULT_COLOR, 
      icon: DEFAULT_ICON,
      name: exam.subject 
    };
    const percentage = exam.totalQuestions > 0 ? Math.round((exam.score / exam.totalQuestions) * 100) : 0;

    return (
      <motion.div
        className="rounded-xl p-4 relative overflow-hidden group cursor-pointer transition-all"
        style={{
          background: "linear-gradient(135deg, #0C0F15 0%, #171A20 100%)",
          border: styles.border,
        }}
        whileHover={{ x: 4, scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        onClick={() => router.push(`/exam/results/${exam.id}`)}
      >
        <div
          className={`absolute inset-0 bg-gradient-to-r ${styles.gradient} opacity-0 group-hover:opacity-100 transition-opacity`}
        />

        <div className="relative">
          {/* Header */}
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center space-x-2">
              <span
                className="text-xs font-medium px-2 py-1 rounded-full flex items-center space-x-1"
                style={{
                  backgroundColor: `${subject.color}20`,
                  color: subject.color,
                }}
              >
                <span>{subject.icon}</span>
                <span>{exam.subjectCode}</span>
              </span>
              {exam.startTime && (
                <span className="text-xs text-gray-500">
                  {format(parseISO(exam.startTime), "MMM d, h:mm a")}
                </span>
              )}
            </div>
            {styles.icon}
          </div>

          {/* Title */}
          <h3 className="font-medium text-white mb-2">{exam.title}</h3>

          {/* Progress or Score */}
          {type === 'completed' ? (
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <FiTarget className="text-green-500" />
                <span className="text-sm text-gray-300">Score</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xl font-bold text-white">{percentage}%</span>
                <span className="text-xs text-gray-500">
                  ({exam.score}/{exam.totalQuestions})
                </span>
              </div>
            </div>
          ) : type === 'in-progress' && exam.endTime ? (
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-400">Time remaining:</span>
              <span className="text-sm text-blue-500">
                {differenceInHours(parseISO(exam.endTime), new Date())}h remaining
              </span>
            </div>
          ) : type === 'expired' ? (
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-400">Expired:</span>
              <span className="text-sm text-red-500">
                {differenceInDays(new Date(), parseISO(exam.endTime!))}d ago
              </span>
            </div>
          ) : null}

          {/* Footer */}
          <div className="flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center space-x-3">
              <span>{exam.totalQuestions} questions</span>
              {exam.timeLimit > 0 && (
                <span>{Math.round(exam.timeLimit / 60)} min</span>
              )}
            </div>
            <span className="group-hover:text-gray-400 transition-colors">
              View Details →
            </span>
          </div>
        </div>
      </motion.div>
    );
  };

  // Section Header Component
  const SectionHeader = ({ title, count, icon: Icon, color, onViewAll, showViewAll = false }: any) => (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center space-x-2">
        <Icon className={`text-${color}-500`} />
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        {count > 0 && (
          <span
            className="px-2 py-0.5 rounded-full text-xs font-medium"
            style={{
              backgroundColor: `${color === "blue" ? "#3E6AE1" : color === "red" ? "#EF4444" : color === "orange" ? "#F59E0B" : "#10B981"}20`,
              color: color === "blue" ? "#3E6AE1" : color === "red" ? "#EF4444" : color === "orange" ? "#F59E0B" : "#10B981",
            }}
          >
            {count}
          </span>
        )}
      </div>
      {showViewAll && count > 0 && (
        <button
          onClick={onViewAll}
          className="text-sm text-gray-500 hover:text-gray-400 transition-colors flex items-center space-x-1"
        >
          <span>View All</span>
          <FiChevronRight />
        </button>
      )}
    </div>
  );

  if (isLoading) return <LoadingState />;
  if (error) return <ErrorState error={error as Error} refetch={refetch} />;
  if (!exams.length) return <EmptyExamsState />;

  return (
    <motion.div
      className="rounded-3xl p-6 relative overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        background: "linear-gradient(135deg, #0C0F15 0%, #171A20 100%)",
        border: "1px solid rgba(62, 106, 225, 0.2)",
      }}
    >
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full filter blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/5 rounded-full filter blur-3xl" />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white mb-1">Exam Results</h2>
            <p className="text-sm text-gray-400">
              Track your performance across all practice tests
            </p>
          </div>

          {/* Subject Filter - Using subjectData */}
          <div className="flex items-center space-x-2">
            <FiFilter className="text-gray-500" />
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="bg-[#0C0F15] text-white rounded-xl px-4 py-2 border border-gray-800 focus:border-blue-500 outline-none"
            >
              <option value="all">All Subjects</option>
              {subjects.map(subject => (
                <option key={subject.code} value={subject.code}>
                  {subject.name} ({subject.code})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={FiCheckCircle}
            label="Done"
            value={processedData.totalCompleted}
            subtext={`of ${processedData.totalExams} total`}
            gradient="from-green-500 to-green-600"
          />
          <StatCard
            icon={FiTrendingUp}
            label="Avg. Score"
            value={`${processedData.averageScore}%`}
            subtext={`Best: ${processedData.bestScore}%`}
            gradient="from-blue-500 to-blue-600"
          />
          <StatCard
            icon={FiClock}
            label="Avg. Time"
            value={`${processedData.averageTimePerExam}m`}
            subtext="per exam"
            gradient="from-purple-500 to-purple-600"
          />
          <StatCard
            icon={FiAward}
            label="Best Subject"
            value={processedData.bestSubject?.name || "—"}
            subtext={processedData.bestSubject ? `${processedData.bestSubject.score}%` : ""}
            gradient="from-orange-500 to-orange-600"
          />
        </div>

        {/* Subject Performance Cards */}
        {Object.keys(processedData.subjectPerformance).length > 0 && (
          <div className="mb-8">
            <h3 className="text-sm font-medium text-gray-400 mb-3">Subject Performance</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Object.entries(processedData.subjectPerformance).map(([code, data]) => (
                <motion.div
                  key={code}
                  className="rounded-xl p-3 relative overflow-hidden"
                  style={{
                    background: "linear-gradient(135deg, #0C0F15 0%, #171A20 100%)",
                    border: `1px solid ${data.color}30`,
                  }}
                  whileHover={{ y: -2 }}
                >
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-lg">{data.icon}</span>
                    <span className="text-xs font-medium" style={{ color: data.color }}>
                      {code}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">{data.name}</span>
                    <span className="text-lg font-bold" style={{ color: data.color }}>
                      {data.score}%
                    </span>
                  </div>
                  <div className="mt-2 h-1 rounded-full bg-gray-800 overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ backgroundColor: data.color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${data.score}%` }}
                      transition={{ duration: 1, delay: 0.2 }}
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="space-y-6">
          {/* In Progress Section */}
          {processedData.inProgress.length > 0 && (
            <div>
              <SectionHeader
                title="In Progress"
                count={processedData.inProgress.length}
                icon={FiClock}
                color="blue"
              />
              <div className="space-y-3">
                {processedData.inProgress.map(exam => (
                  <ExamCard key={exam.id} exam={exam} type="in-progress" />
                ))}
              </div>
            </div>
          )}

          {/* Expired Section */}
          {processedData.expired.length > 0 && (
            <div>
              <SectionHeader
                title="Expired"
                count={processedData.expired.length}
                icon={FiAlertCircle}
                color="red"
              />
              <div className="space-y-3">
                {processedData.expired.slice(0, 2).map(exam => (
                  <ExamCard key={exam.id} exam={exam} type="expired" />
                ))}
                {processedData.expired.length > 2 && (
                  <button className="text-sm text-gray-500 hover:text-gray-400 transition-colors">
                    +{processedData.expired.length - 2} more expired tests
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Completed Section */}
          {processedData.completed.length > 0 && (
            <div>
              <SectionHeader
                title="Completed"
                count={processedData.allCompleted.length}
                icon={FiCheckCircle}
                color="green"
                showViewAll={processedData.hasMoreCompleted}
                onViewAll={() => setShowAllCompleted(true)}
              />
              <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {processedData.completed.map(exam => (
                    <motion.div
                      key={exam.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                    >
                      <ExamCard exam={exam} type="completed" />
                    </motion.div>
                  ))}
                </AnimatePresence>
                
                {processedData.hasMoreCompleted && !showAllCompleted && (
                  <motion.button
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-green-500/10 to-green-600/10 text-green-500 font-medium flex items-center justify-center space-x-2 hover:from-green-500/20 hover:to-green-600/20 transition-all border border-green-500/20"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowAllCompleted(true)}
                  >
                    <span>Load More ({processedData.allCompleted.length - processedData.completed.length} remaining)</span>
                  </motion.button>
                )}
              </div>
            </div>
          )}

          {/* Upcoming Section */}
          {processedData.upcoming.length > 0 && (
            <div>
              <SectionHeader
                title="Upcoming"
                count={processedData.allUpcoming.length}
                icon={FiCalendar}
                color="orange"
                showViewAll={processedData.hasMoreUpcoming}
                onViewAll={() => setShowAllUpcoming(true)}
              />
              <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {processedData.upcoming.map(exam => (
                    <motion.div
                      key={exam.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                    >
                      <ExamCard exam={exam} type="upcoming" />
                    </motion.div>
                  ))}
                </AnimatePresence>

                {processedData.hasMoreUpcoming && !showAllUpcoming && (
                  <motion.button
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-500/10 to-orange-600/10 text-orange-500 font-medium flex items-center justify-center space-x-2 hover:from-orange-500/20 hover:to-orange-600/20 transition-all border border-orange-500/20"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowAllUpcoming(true)}
                  >
                    <span>Load More ({processedData.allUpcoming.length - processedData.upcoming.length} remaining)</span>
                  </motion.button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};