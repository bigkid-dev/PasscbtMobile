import {
  UserPlus,
  ClipboardCheck,
  MonitorCog,
  TrendingUp,
  Trophy,
  ArrowRight,
  CheckCircle,
} from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { motion } from "framer-motion";

const steps = [
  {
    icon: <UserPlus className="h-8 w-8" />,
    step: "01",
    title: "Sign Up",
    description:
      "Get instant access to our platform. Explore all features with zero risk and start your journey to JAMB success.",
    highlight: "Easy payment • free trial",
    color: "from-blue-500 to-cyan-500",
    delay: 0.1,
  },
  {
    icon: <ClipboardCheck className="h-8 w-8" />,
    step: "02",
    title: "Complete Your Assessment",
    description:
      "Take our personalized diagnostic test to understand your current level. We analyze your strengths and weaknesses to create your custom learning path.",
    highlight: "Tailored to your specific needs",
    color: "from-purple-500 to-pink-500",
    delay: 0.2,
  },
  {
    icon: <MonitorCog className="h-8 w-8" />,
    step: "03",
    title: "Practice with CBT Simulations",
    description:
      "Engage with thousands of realistic practice questions. Experience the exact JAMB exam interface with timed tests and instant feedback.",
    highlight: "Real-time performance tracking",
    color: "from-green-500 to-emerald-500",
    delay: 0.3,
  },
  {
    icon: <TrendingUp className="h-8 w-8" />,
    step: "04",
    title: "Track Weekly Progress",
    description:
      "Receive detailed progress reports showing exactly where you're improving and where to focus next. Data-driven insights for maximum growth.",
    highlight: "Actionable improvement recommendations",
    color: "from-orange-500 to-red-500",
    delay: 0.4,
  },
  {
    icon: <Trophy className="h-8 w-8" />,
    step: "05",
    title: "Score Above 300 & Secure Admission",
    description:
      "With our proven system, you'll be fully prepared for exam day. Join thousands of students who've achieved their dream scores and secured university admission.",
    highlight: "Join the top 5% of scorers",
    color: "from-yellow-500 to-orange-500",
    delay: 0.5,
  },
];

const benefits = [
  "Comprehensive, Syllabus-Aligned Interactive Exam Notes",
  "AI-powered personalized study plans",
  "Artificial Intelligence–Derived Exam Trends",
  "Real JAMB past questions database",
  "Detailed performance analytics",
  "24/7 access on any device",
  "2026 AI predicted Exam",
  "Expert tutor answers and explanations",
];

export default function HowItWorksSection() {
  return (
    <section className="relative py-20 md:py-32 overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-black to-[#007F73]" />
      <div className="absolute inset-0 opacity-[0.03]">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(circle at 25% 25%, #ffffff 1px, transparent 1px)`,
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      <div className="relative container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-accent/10 border border-accent/20 rounded-full mb-6"
          >
            <div className="h-2 w-2 bg-accent rounded-full animate-pulse" />
            <span className="text-sm font-medium text-accent">
              Your Path to Success
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-4"
          >
            <span className="text-white">Join The Top 10,000 Students</span>
            <span className="block text-accent mt-2">Who Score Above 300</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg text-gray-300 max-w-3xl mx-auto"
          >
            Follow our proven 5-step system to transform your JAMB preparation
            and secure your university admission
          </motion.p>
        </div>

        {/* Steps Process */}
        <div className="relative">
          {/* Connecting Line */}
          <div className="hidden lg:block absolute left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-accent/30 via-accent/20 to-transparent -translate-x-1/2" />

          <div className="space-y-8 lg:space-y-12">
            {steps.map((stepItem, index) => (
              <motion.div
                key={stepItem.step}
                initial={{ opacity: 0, x: index % 2 === 0 ? -30 : 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: stepItem.delay }}
                className={`relative flex flex-col lg:flex-row items-center gap-8 ${
                  index % 2 === 0 ? "lg:flex-row" : "lg:flex-row-reverse"
                }`}
              >
                {/* Step Content */}
                <div
                  className={`lg:w-1/2 ${index % 2 === 0 ? "lg:pr-12" : "lg:pl-12"}`}
                >
                  <div className="glass-card p-6 md:p-8 rounded-2xl border border-white/5 hover:border-white/10 transition-all duration-300">
                    {/* Step Header */}
                    <div className="flex items-center gap-4 mb-6">
                      <div
                        className={`h-14 w-14 rounded-xl bg-gradient-to-br ${stepItem.color} flex items-center justify-center`}
                      >
                        <div className="text-white">{stepItem.icon}</div>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-400">
                          STEP {stepItem.step}
                        </div>
                        <h3 className="text-xl md:text-2xl font-bold text-white mt-1">
                          {stepItem.title}
                        </h3>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-gray-300 leading-relaxed mb-4">
                      {stepItem.description}
                    </p>

                    {/* Highlight */}
                    <div className="flex items-center gap-2 text-sm text-accent font-medium">
                      <CheckCircle className="h-4 w-4" />
                      {stepItem.highlight}
                    </div>
                  </div>
                </div>

                {/* Step Number Circle */}
                <div className="lg:w-1/2 flex justify-center lg:justify-center relative">
                  <div className="relative">
                    <div className="h-20 w-20 rounded-full bg-black border-4 border-gray-800 flex items-center justify-center relative">
                      {/* Outer Glow */}
                      <div
                        className={`absolute -inset-4 bg-gradient-to-br ${stepItem.color} rounded-full opacity-20 blur-xl`}
                      />

                      {/* Inner Circle */}
                      <div
                        className={`h-16 w-16 rounded-full bg-gradient-to-br ${stepItem.color} flex items-center justify-center`}
                      >
                        <span className="text-2xl font-bold text-white">
                          {stepItem.step}
                        </span>
                      </div>
                    </div>

                    {/* Connector Dots */}
                    {index < steps.length - 1 && (
                      <div className="hidden lg:block absolute -bottom-12 left-1/2 -translate-x-1/2">
                        <div className="h-8 w-1 bg-gradient-to-b from-accent/50 to-transparent" />
                        <div className="h-3 w-3 rounded-full bg-accent mx-auto mt-2" />
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Benefits & CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-20 glass-card rounded-2xl border border-white/5 p-8 md:p-10"
        >
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div>
              <h3 className="text-2xl font-bold text-white mb-6">
                What You Get With Our Platform:
              </h3>

              <ul className="space-y-4">
                {benefits.map((benefit, index) => (
                  <motion.li
                    key={benefit}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.1 * index }}
                    className="flex items-start gap-3 group"
                  >
                    <div className="h-6 w-6 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:bg-accent/20 transition-colors">
                      <CheckCircle className="h-4 w-4 text-accent" />
                    </div>
                    <span className="text-gray-300 group-hover:text-white transition-colors">
                      {benefit}
                    </span>
                  </motion.li>
                ))}
              </ul>

              <div className="mt-8">
                <Button
                  asChild
                  size="lg"
                  className="bg-accent hover:bg-accent/50 text-black font-semibold rounded-xl px-8 py-6 text-lg shadow-lg shadow-accent/20"
                >
                  <Link href="/signup" className="flex items-center gap-2">
                    Get Started
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                </Button>
              </div>
            </div>

            <div className="relative h-64 lg:h-80 rounded-xl overflow-hidden">
              {/* Replace with your actual image */}
              <div className="absolute inset-0 bg-gradient-to-br from-accent/10 to-purple-500/10 flex items-center justify-center">
                <div className="text-center p-6">
                  <Trophy className="h-16 w-16 text-accent mx-auto mb-4" />
                  <h4 className="text-xl font-bold text-white mb-2">
                    Imagine Your Success
                  </h4>
                  <p className="text-gray-300">
                    Receiving your JAMB result with a score above 300!
                  </p>
                </div>
              </div>

              {/* Decorative Elements */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-accent to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-accent to-transparent" />
            </div>
          </div>
        </motion.div>

        {/* Final CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="mt-16 text-center"
        >
          <p className="text-lg text-gray-300 mb-8 max-w-2xl mx-auto">
            Every day you delay is another day your competition gets ahead. JAMB
            is right around the corner—start preparing now for a massive
            advantage.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              asChild
              size="lg"
              className="bg-accent hover:bg-accent-hover text-black font-semibold rounded-xl px-8 py-6 text-lg"
            >
              <Link href="/signup">Try a Demo Now</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-2 border-accent/30 hover:border-accent hover:bg-accent/5 text-white font-semibold rounded-xl px-8 py-6 text-lg"
            >
              <Link href="/contact">Contact Us for More Info</Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
