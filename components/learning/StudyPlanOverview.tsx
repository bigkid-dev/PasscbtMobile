import { motion, AnimatePresence } from "framer-motion";
import {
  FiCheckCircle,
  FiClock,
  FiCalendar,
  FiTrendingUp,
  FiBook,
  FiChevronRight,
  FiAlertCircle,
  FiPlusCircle,
  FiChevronDown,
  FiChevronUp,
} from "react-icons/fi";
import { useMemo, useState } from "react";
import {
  format,
  isToday,
  isPast,
  isFuture,
  parseISO,
  startOfDay,
} from "date-fns";
import { useRouter } from "next/navigation";

// Types
interface Topic {
  title: string;
  id: string;
}

interface StudyItem {
  id: string;
  topicId: string;
  date: string;
  completed: boolean;
  notes: string;
  duration: number;
  topic: Topic;
}

interface StudyPlan {
  id: string;
  title: string;
  color: string;
  subject: {
    name: string;
    code: string;
  };
  items: StudyItem[];
}

// Empty State Component
const EmptyStudyState = () => {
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
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-64 h-64 bg-blue-500 rounded-full filter blur-3xl" />
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-purple-500 rounded-full filter blur-3xl" />
      </div>

      <div className="relative z-10 flex flex-col items-center text-center">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#3E6AE1] to-[#667EEA] flex items-center justify-center mb-6">
          <FiBook className="text-4xl text-white" />
        </div>

        <h2 className="text-2xl font-bold text-white mb-3">
          No Study Plans Yet
        </h2>
        <p className="text-gray-400 max-w-md mb-8">
          Create your first study plan to start your learning journey with
          personalized schedules and progress tracking.
        </p>

        <motion.button
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#3E6AE1] to-[#667EEA] text-white font-medium flex items-center space-x-2 hover:shadow-lg hover:shadow-blue-500/25 transition-shadow"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {router.push("/dashboard/plan")}}
        >
          <FiPlusCircle className="text-xl" />
          <span>Create Study Plan</span>
        </motion.button>
      </div>
    </motion.div>
  );
};

// Main Dashboard Component
export const StudyDashboard = ({ studyPlans }: { studyPlans: StudyPlan[] }) => {
  const router = useRouter();
  const [showUpComing, setShowUpComing] = useState(false);
  const [overduePage, setOverduePage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  // Process study items with proper date handling
  const processedItems = useMemo(() => {
    const today = startOfDay(new Date());
    const allItems = studyPlans.flatMap((plan) =>
      plan.items.map((item) => ({
        ...item,
        subjectName: plan.subject.name,
        subjectCode: plan.subject.code,
        subjectColor: plan.color,
        planTitle: plan.title,
        planId: plan.id,
        parsedDate: parseISO(item.date),
      })),
    );

    const todayItems = allItems.filter(
      (item) => isToday(item.parsedDate) && !item.completed,
    );

    const overdueItems = allItems
      .filter(
        (item) =>
          isPast(item.parsedDate) &&
          !isToday(item.parsedDate) &&
          !item.completed,
      )
      .sort((a, b) => a.parsedDate.getTime() - b.parsedDate.getTime()); // Sort by oldest first

    const completedToday = allItems.filter(
      (item) => item.completed && isToday(item.parsedDate),
    );

    const upcomingItems = allItems
      .filter(
        (item) =>
          isFuture(item.parsedDate) &&
          !isToday(item.parsedDate) &&
          !item.completed,
      )
      .sort((a, b) => a.parsedDate.getTime() - b.parsedDate.getTime());

    const totalItems = allItems.length;
    const completedItems = allItems.filter((item) => item.completed).length;
    const progress = totalItems > 0 ? (completedItems / totalItems) * 100 : 0;

    // Paginate overdue items
    const paginatedOverdueItems = overdueItems.slice(
      0,
      overduePage * ITEMS_PER_PAGE,
    );
    const hasMoreOverdue = overdueItems.length > paginatedOverdueItems.length;

    return {
      todayItems,
      overdueItems: paginatedOverdueItems,
      allOverdueItems: overdueItems,
      hasMoreOverdue,
      completedToday,
      upcomingItems,
      progress,
      completedItems,
      totalItems,
    };
  }, [studyPlans, overduePage]);

  const handleLoadMoreOverdue = () => {
    setOverduePage((prev) => prev + 1);
  };

  const handleItemClick = (topicId: string, planId: string) => {
    router.push(`/dashboard/learning/${topicId}`);
  };

  // Stats Cards
  const StatCard = ({ icon: Icon, label, value, color, subtext }: any) => (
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
          className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center`}
        >
          <Icon className="text-white text-xl" />
        </div>
      </div>
    </motion.div>
  );

  // Study Item Component
  const StudyItemCard = ({
    item,
    type,
  }: {
    item: any;
    type: "today" | "overdue" | "upcoming";
  }) => {
    const getTypeStyles = () => {
      switch (type) {
        case "overdue":
          return {
            border: "1px solid rgba(239, 68, 68, 0.3)",
            gradient: "from-red-500/10 to-transparent",
            icon: <FiAlertCircle className="text-red-500" />,
            hoverBorder: "hover:border-red-500/50",
          };
        case "today":
          return {
            border: "1px solid rgba(62, 106, 225, 0.3)",
            gradient: "from-blue-500/10 to-transparent",
            icon: <FiClock className="text-blue-500" />,
            hoverBorder: "hover:border-blue-500/50",
          };
        default:
          return {
            border: "1px solid rgba(16, 185, 129, 0.3)",
            gradient: "from-green-500/10 to-transparent",
            icon: <FiCalendar className="text-green-500" />,
            hoverBorder: "hover:border-green-500/50",
          };
      }
    };

    const styles = getTypeStyles();

    return (
      <motion.div
        className={`rounded-xl p-4 relative overflow-hidden group cursor-pointer transition-all ${styles.hoverBorder}`}
        style={{
          background: "linear-gradient(135deg, #0C0F15 0%, #171A20 100%)",
          border: styles.border,
        }}
        whileHover={{ x: 4, scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        onClick={() => handleItemClick(item.topicId, item.planId)}
      >
        <div
          className={`absolute inset-0 bg-gradient-to-r ${styles.gradient} opacity-0 group-hover:opacity-100 transition-opacity`}
        />

        <div className="relative flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <span
                className="text-xs font-medium px-2 py-1 rounded-full"
                style={{
                  backgroundColor: `${item.subjectColor}20`,
                  color: item.subjectColor,
                }}
              >
                {item.subjectCode}
              </span>
              <span className="text-xs text-gray-500">
                {format(item.parsedDate, "MMM d, h:mm a")}
              </span>
              {type === "overdue" && (
                <span className="text-xs text-red-500 font-medium">
                  {Math.ceil(
                    (new Date().getTime() - item.parsedDate.getTime()) /
                      (1000 * 60 * 60 * 24),
                  )}{" "}
                  days overdue
                </span>
              )}
            </div>

            <h3 className="font-medium text-white mb-1">{item.topic.title}</h3>
            <p className="text-sm text-gray-400 line-clamp-2">{item.notes}</p>

            <div className="flex items-center mt-3 text-xs text-gray-500">
              <FiBook className="mr-1" />
              <span>{item.duration} min</span>
            </div>
          </div>

          <div className="ml-4 flex flex-col items-end">
            {styles.icon}
            <span className="text-xs text-gray-600 mt-2 group-hover:text-gray-500 transition-colors">
              View →
            </span>
          </div>
        </div>
      </motion.div>
    );
  };

  // Section Header
  const SectionHeader = ({ title, count, icon: Icon, color }: any) => (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center space-x-2">
        <Icon className={`text-${color}-500`} />
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        {count > 0 && (
          <span
            className="px-2 py-0.5 rounded-full text-xs font-medium"
            style={{
              backgroundColor: `${color === "blue" ? "#3E6AE1" : color === "red" ? "#EF4444" : "#10B981"}20`,
              color,
            }}
          >
            {count}
          </span>
        )}
      </div>
    </div>
  );

  if (studyPlans.length === 0) {
    return <EmptyStudyState />;
  }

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
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-white mb-1">
              Study Overview
            </h2>
            <p className="text-sm text-gray-400">
              {format(new Date(), "EEEE, MMMM d, yyyy")}
            </p>
          </div>

          {/* Progress Ring */}
          <div className="relative w-16 h-16">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="32"
                cy="32"
                r="28"
                fill="none"
                stroke="#2A2F38"
                strokeWidth="4"
              />
              <circle
                cx="32"
                cy="32"
                r="28"
                fill="none"
                stroke="url(#gradient)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 28}`}
                strokeDashoffset={`${2 * Math.PI * 28 * (1 - processedItems.progress / 100)}`}
                style={{ transition: "stroke-dashoffset 0.5s" }}
              />
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#3E6AE1" />
                  <stop offset="100%" stopColor="#667EEA" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xs font-bold text-white">
                {Math.round(processedItems.progress)}%
              </span>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <StatCard
            icon={FiClock}
            label="Today's Tasks"
            value={processedItems.todayItems.length}
            color="from-blue-500 to-blue-600"
            subtext={`${processedItems.completedToday.length} completed`}
          />
          <StatCard
            icon={FiCheckCircle}
            label="Completed"
            value={processedItems.completedItems}
            color="from-green-500 to-green-600"
            subtext={`of ${processedItems.totalItems} total`}
          />
          <StatCard
            icon={FiTrendingUp}
            label="Streak"
            value="7"
            color="from-purple-500 to-purple-600"
            subtext="days"
          />
          <StatCard
            icon={FiAlertCircle}
            label="Overdue"
            value={processedItems.allOverdueItems.length}
            color="from-red-500 to-red-600"
          />
        </div>

        {/* Main Content Grid */}
        <div className="space-y-6">
          {/* Today's Section */}
          <div>
            <SectionHeader
              title="Today"
              count={processedItems.todayItems.length}
              icon={FiClock}
              color="blue"
            />
            {processedItems.todayItems.length > 0 ? (
              <div className="space-y-3">
                {processedItems.todayItems.map((item) => (
                  <StudyItemCard key={item.id} item={item} type="today" />
                ))}
              </div>
            ) : (
              <div
                className="rounded-xl p-8 text-center"
                style={{ background: "#0C0F15", border: "1px dashed #2A2F38" }}
              >
                <p className="text-gray-500">
                  No tasks for today. Time to review or rest! ✨
                </p>
              </div>
            )}
          </div>

          {/* Completed Today */}
          {processedItems.completedToday.length > 0 && (
            <div>
              <SectionHeader
                title="Completed Today"
                count={processedItems.completedToday.length}
                icon={FiCheckCircle}
                color="green"
              />
              <div className="space-y-3 opacity-75">
                {processedItems.completedToday.slice(0, 2).map((item) => (
                  <motion.div
                    key={item.id}
                    className="rounded-xl p-4 cursor-pointer"
                    style={{
                      background:
                        "linear-gradient(135deg, #0C0F15 0%, #171A20 100%)",
                      border: "1px solid rgba(16, 185, 129, 0.2)",
                    }}
                    whileHover={{ x: 4 }}
                    onClick={() => handleItemClick(item.topicId, item.planId)}
                  >
                    <div className="flex items-center">
                      <FiCheckCircle className="text-green-500 mr-3 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm text-white line-through opacity-70">
                          {item.topic.title}
                        </p>
                        <p className="text-xs text-gray-500">
                          {item.subjectName}
                        </p>
                      </div>
                      <span className="text-xs text-gray-600">View →</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
          {/* Overdue Section - Only show if there are overdue items */}
          {processedItems.allOverdueItems.length > 0 && (
            <div>
              <SectionHeader
                title="Overdue"
                count={processedItems.allOverdueItems.length}
                icon={FiAlertCircle}
                color="red"
              />
              <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {processedItems.overdueItems.map((item) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.2 }}
                    >
                      <StudyItemCard item={item} type="overdue" />
                    </motion.div>
                  ))}
                </AnimatePresence>

                {processedItems.hasMoreOverdue && (
                  <motion.button
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-red-500/10 to-red-600/10 text-red-500 font-medium flex items-center justify-center space-x-2 hover:from-red-500/20 hover:to-red-600/20 transition-all border border-red-500/20"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleLoadMoreOverdue}
                  >
                    <FiChevronDown className="text-lg" />
                    <span>
                      Load More (
                      {processedItems.allOverdueItems.length -
                        processedItems.overdueItems.length}{" "}
                      remaining)
                    </span>
                  </motion.button>
                )}
              </div>
            </div>
          )}

          {/* Toggle Upcoming Button */}
          <motion.button
            className="w-full mt-6 py-3 rounded-xl bg-gradient-to-r from-[#3E6AE1] to-[#667EEA] text-white font-medium flex items-center justify-center space-x-2 hover:shadow-lg hover:shadow-blue-500/25 transition-shadow"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowUpComing(!showUpComing)}
          >
            <span>{!showUpComing ? "See Upcoming" : "Hide Upcoming"}</span>
            {showUpComing ? <FiChevronUp /> : <FiChevronDown />}
          </motion.button>

          {/* Upcoming Preview */}
          <AnimatePresence>
            {showUpComing && processedItems.upcomingItems.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
              >
                <SectionHeader
                  title="Upcoming"
                  count={processedItems.upcomingItems.length}
                  icon={FiCalendar}
                  color="green"
                />
                <div className="space-y-3">
                  {processedItems.upcomingItems.map((item) => (
                    <StudyItemCard key={item.id} item={item} type="upcoming" />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};
