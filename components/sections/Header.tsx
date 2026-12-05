// Header.js
import { motion } from "framer-motion";

const Header = () => {
  return (
    <header className="bg-gradient-to-r from-blue-800 via-blue-600 to-blue-400 text-white py-32 px-8 text-center">
      <motion.h1
        className="text-4xl sm:text-5xl font-extrabold mb-6"
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
      >
        Ready to Beat the JAMB Odds and Score Above 300?
      </motion.h1>
      <motion.p
        className="text-lg sm:text-xl mb-8 max-w-2xl mx-auto"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 2, ease: "easeOut" }}
      >
        Join the 10,000+ students who will smash their JAMB goals this year. Get personalized practice, AI-powered learning, and expert-driven strategies—designed to push you past 300.
      </motion.p>
      <motion.div
        className="flex justify-center space-x-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2.5 }}
      >
        <button className="bg-yellow-500 text-white py-3 px-8 rounded-full text-lg hover:bg-yellow-600 transition-all duration-300 shadow-lg">
          Start Your Free Trial Today
        </button>
        <button className="border-2 border-yellow-500 text-yellow-500 py-3 px-8 rounded-full text-lg hover:bg-yellow-500 hover:text-white transition-all duration-300 shadow-lg">
          Learn How We Can Help You Score Above 300
        </button>
      </motion.div>
    </header>
  );
};

export default Header;
