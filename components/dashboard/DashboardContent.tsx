// DashboardContent.tsx

import { motion } from "framer-motion";

const TestSection = () => (
  <motion.div
    className="custom-card"
    initial={{ y: -50, opacity: 0 }}
    animate={{ y: 0, opacity: 1 }}
    transition={{ duration: 0.5 }}
  >
    <h3 className="text-2xl font-semibold text-[#007F73]">Test Section</h3>
    <ul className="space-y-2 mt-4">
      <li>Knowledge-based Test</li>
      <li>Speed Test</li>
      <li>AI-Predicted Test</li>
      <li>Standard JAMB Simulation Test</li>
    </ul>
  </motion.div>
);

const LearningSection = () => (
  <motion.div
    className="custom-card"
    initial={{ y: -50, opacity: 0 }}
    animate={{ y: 0, opacity: 1 }}
    transition={{ duration: 0.5 }}
  >
    <h3 className="text-2xl font-semibold text-[#007F73]">Learning Section</h3>
    <ul className="space-y-2 mt-4">
      <li>Syllabus & Topics</li>
      <li>Explanations</li>
      <li>Practice Questions</li>
    </ul>
  </motion.div>
);

const StudyPlan = () => (
  <motion.div
    className="custom-card"
    initial={{ y: -50, opacity: 0 }}
    animate={{ y: 0, opacity: 1 }}
    transition={{ duration: 0.5 }}
  >
    <h3 className="text-2xl font-semibold text-[#007F73]">Study Plan</h3>
    <div className="mt-4">
      <div>Calendar goes here</div>
      <div>Reminders</div>
    </div>
  </motion.div>
);

const PerformanceAnalytics = () => (
  <motion.div
    className="custom-card"
    initial={{ y: -50, opacity: 0 }}
    animate={{ y: 0, opacity: 1 }}
    transition={{ duration: 0.5 }}
  >
    <h3 className="text-2xl font-semibold text-[#007F73]">Performance & Analytics</h3>
    <div className="mt-4">
      {/* Chart and performance stats */}
    </div>
  </motion.div>
);

const DashboardContent = () => (
  <div className="space-y-6">
    <TestSection />
    <LearningSection />
    <StudyPlan />
    <PerformanceAnalytics />
  </div>
);

export default DashboardContent;
