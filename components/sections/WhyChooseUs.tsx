import { motion } from "framer-motion";

const WhyChooseUs = () => {
  return (
    <section className="py-32 px-8 text-center bg-gray-50">
      <h2 className="text-3xl sm:text-4xl font-semibold mb-12 text-gray-800">
        Why Our Platform is Your Key to Scoring Above 300 in JAMB
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-16">
        <motion.div
          className="p-8 bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.5 }}
        >
          <h3 className="text-xl font-semibold text-yellow-500 mb-4">Realistic CBT Mock Exams</h3>
          <p>Thousands of practice questions and exam simulations to mirror the real JAMB experience. We focus on what matters most: getting you exam-ready.</p>
        </motion.div>
        <motion.div
          className="p-8 bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.7 }}
        >
          <h3 className="text-xl font-semibold text-yellow-500 mb-4">Personalized Learning Paths</h3>
          <p>We don’t just teach; we tailor your prep to match your strengths and weaknesses.</p>
        </motion.div>
        <motion.div
          className="p-8 bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.9 }}
        >
          <h3 className="text-xl font-semibold text-yellow-500 mb-4">AI-Driven Focus Areas</h3>
          <p>Identify and master high-probability topics—so you can spend less time guessing and more time preparing.</p>
        </motion.div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
