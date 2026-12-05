import {
  BrainCircuit,
  Rocket,
  Users,
  Rows,
  Clock,
  Handshake,
} from "lucide-react";

const differentiators = [
  {
    icon: <Clock className="h-6 w-6" />,
    title: "Realistic CBT Mock Exams",
    description:
      "Thousands of practice questions and exam simulations that mirror the real JAMB experience. Get exam-ready with authentic test conditions.",
    accentColor: "from-purple-500 to-pink-500",
  },
  {
    icon:  <Users className="h-6 w-6" /> ,
    title: "Personalized Learning Paths",
    description:
      "Tailored preparation that adapts to your strengths and weaknesses. No generic studying—only what you need to improve.",
    accentColor: "from-blue-500 to-cyan-500",
  },
  {
    icon: <BrainCircuit className="h-6 w-6" />,
    title: "AI-Driven Focus Areas",
    description:
      "Identify and master high-probability topics. Spend less time guessing and more time on what actually matters for your success.",
    accentColor: "from-green-500 to-emerald-500",
  },
  {
    icon: <Rows className="h-6 w-6" />,
    title: "Weekly Progress Reports",
    description:
      "Track improvements with actionable insights. Know exactly where to focus next for maximum impact on your score.",
    accentColor: "from-orange-500 to-red-500",
  },
  {
    icon: <Rocket className="h-6 w-6" />,
    title: "Avoid Being Part of 98,000+",
    description:
      "Designed to help you escape the statistics. Don't be among the students scoring below 200 due to poor preparation.",
    accentColor: "from-yellow-500 to-orange-500",
  },
  {
    icon: <Handshake className="h-6 w-6" />,
    title: "Proven Success System",
    description:
      "Join thousands of students who've improved their scores by 100+ points using our structured approach to JAMB preparation.",
    accentColor: "from-indigo-500 to-purple-500",
  },
];

export default function WhyChooseUsSection() {
  return (
    <section
      id="why-choose-us"
      className="relative py-20 md:py-32 overflow-hidden"
    >
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-black to-gray-900" />

      {/* Grid Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(to right, #ffffff 1px, transparent 1px),
                           linear-gradient(to bottom, #ffffff 1px, transparent 1px)`,
            backgroundSize: "50px 50px",
          }}
        />
      </div>

      <div className="relative container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-accent/10 border border-accent/20 rounded-full mb-6">
            <div className="h-2 w-2 bg-accent rounded-full animate-pulse" />
            <span className="text-sm font-medium text-accent">
              Why We're Different
            </span>
          </div>

          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-4">
            <span className="text-white">What Makes Us</span>
            <span className="text-accent ml-2">Different?</span>
          </h2>

          <p className="text-lg text-gray-300 max-w-2xl mx-auto">
            We don't just provide study materials—we provide a complete system
            designed to get you results.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid gap-6 md:gap-8 md:grid-cols-2 lg:grid-cols-3">
          {differentiators.map((feature, index) => (
            <div key={index} className="group relative">
              {/* Animated Border */}
              <div
                className="absolute -inset-0.5 bg-gradient-to-r opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl blur"
                style={{
                  backgroundImage: `linear-gradient(to right, ${feature.accentColor
                    .split(" ")
                    .join(", ")})`,
                }}
              />

              {/* Feature Card */}
              <div className="relative glass-card p-6 md:p-8 rounded-2xl border border-white/5 group-hover:border-white/10 transition-all duration-300 hover:translate-y-[-4px]">
                {/* Icon Container */}
                <div
                  className={`mb-6 p-3 rounded-xl bg-gradient-to-br ${feature.accentColor} w-fit`}
                >
                  <div className="text-white">{feature.icon}</div>
                </div>

                {/* Title */}
                <h3 className="text-xl font-semibold text-white mb-3 group-hover:text-accent transition-colors duration-300">
                  {feature.title}
                </h3>

                {/* Description */}
                <p className="text-gray-300 leading-relaxed">
                  {feature.description}
                </p>

                {/* Decorative Line */}
                <div className="mt-6 pt-6 border-t border-white/5 group-hover:border-accent/30 transition-colors duration-300">
                  <div
                    className={`h-1 w-12 bg-gradient-to-r ${feature.accentColor} rounded-full`}
                  />
                </div>
              </div>

              {/* Number Badge */}
              <div className="absolute -top-3 -right-3 h-8 w-8 rounded-full bg-black border border-white/10 flex items-center justify-center">
                <span className="text-xs font-bold text-gray-400">
                  0{index + 1}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Stats Banner */}
        <div className="mt-20 glass-card rounded-2xl border border-white/5 p-6 md:p-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-accent mb-2">
                98,000+
              </div>
              <div className="text-sm text-gray-400">
                Students Scoring Below 200
              </div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-green-500 mb-2">
                12,414
              </div>
              <div className="text-sm text-gray-400">Score 250+</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-purple-500 mb-2">
                10,000
              </div>
              <div className="text-sm text-gray-400">Our Target to Help</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-orange-500 mb-2">
                100+
              </div>
              <div className="text-sm text-gray-400">
                Average Score Improvement
              </div>
            </div>
          </div>
        </div>

        {/* CTA Footer */}
        <div className="mt-16 text-center">
          <p className="text-lg text-gray-300 mb-8 max-w-2xl mx-auto">
            Ready to transform your JAMB preparation and join the top scorers?
          </p>
          <button className="inline-flex items-center gap-2 px-8 py-4 bg-accent hover:bg-accent-hover text-black font-semibold rounded-xl text-lg transition-all duration-300 hover:scale-105 shadow-lg shadow-accent/20">
            Start Your Journey Today
            <Rocket className="h-5 w-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
