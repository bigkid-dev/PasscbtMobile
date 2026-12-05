import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  TooltipProps
} from 'recharts';
import { ValueType, NameType } from 'recharts/types/component/DefaultTooltipContent';

const JambResultsBreakdown = () => {
  // Data from the original list
  const resultsData = [
    { scoreRange: "320+", students: 4756, color: "#007F73" },
    { scoreRange: "300-319", students: 7658, color: "#00A396" },
    { scoreRange: "250-299", students: 1241400, color: "#1C8C7F" },
    { scoreRange: "200-249", students: 334560, color: "#30A99C" },
    { scoreRange: "160-199", students: 98318, color: "#45C6B8" },
    { scoreRange: "140-159", students: 48819, color: "#59E4D4" },
    { scoreRange: "120-139", students: 5741, color: "#6EFFF0" },
    { scoreRange: "100-119", students: 3820, color: "#82FFFF" },
    { scoreRange: "<100", students: 2031, color: "#97FFFF" }
  ];

  // Calculate total for percentages
  const totalStudents = resultsData.reduce((sum, item) => sum + item.students, 0);

  // Properly typed CustomTooltip
  const CustomTooltip = (props: any) => {
    const { active, payload } = props;
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const percentage = ((data.students / totalStudents) * 100).toFixed(1);

      return (
        <div className="bg-black/90 backdrop-blur-sm p-4 border border-gray-700 rounded-xl shadow-xl">
          <p className="font-semibold text-white mb-2">{data.scoreRange}</p>
          <div className="space-y-1">
            <p className="text-gray-300">
              Students: <span className="font-bold text-white ml-2">{data.students.toLocaleString()}</span>
            </p>
            <p className="text-gray-300">
              Percentage: <span className="font-bold text-brand ml-2">{percentage}%</span>
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <section className="relative py-20 md:py-32 overflow-hidden bg-black">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `linear-gradient(to right, #007F73 1px, transparent 1px),
                           linear-gradient(to bottom, #007F73 1px, transparent 1px)`,
          backgroundSize: '40px 40px'
        }} />
      </div>

      <div className="relative container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-brand/10 border border-brand/20 rounded-full mb-6"
            style={{ backgroundColor: 'rgba(0, 127, 115, 0.1)', borderColor: 'rgba(0, 127, 115, 0.3)' }}>
            <div className="h-2 w-2 bg-brand rounded-full animate-pulse" style={{ backgroundColor: '#007F73' }} />
            <span className="text-sm font-medium text-brand-light" style={{ color: '#4DC8BD' }}>
              2025 UTME Results
            </span>
          </div>

          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-4">
            <span className="text-white">The Reality of JAMB Scores</span>
            <span className="block text-brand mt-2" style={{ color: '#007F73' }}>Can You Afford to Fail?</span>
          </h2>

          <p className="text-lg text-gray-300 max-w-3xl mx-auto">
            These statistics are heartbreaking, but they also show the opportunity for you to stand out
          </p>
        </motion.div>

        {/* Chart Container */}
        <div className="glass-card rounded-2xl border border-white/5 p-6 md:p-8 mb-12">
          {/* Chart */}
          <div className="h-[400px] w-full mb-8" style={{ minHeight: '400px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={resultsData}
                margin={{ top: 20, right: 30, left: 20, bottom: 70 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                <XAxis
                  dataKey="scoreRange"
                  angle={-45}
                  textAnchor="end"
                  height={70}
                  tick={{ fill: '#999', fontSize: 12 }}
                  axisLine={{ stroke: '#444' }}
                  tickLine={{ stroke: '#444' }}
                />
                <YAxis
                  tickFormatter={(value) => {
                    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
                    if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
                    return value;
                  }}
                  tick={{ fill: '#999' }}
                  axisLine={{ stroke: '#444' }}
                  tickLine={{ stroke: '#444' }}
                />
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ fill: 'rgba(0, 127, 115, 0.1)' }}
                />
                <Bar
                  dataKey="students"
                  name="Number of Students"
                  radius={[4, 4, 0, 0]}
                >
                  {resultsData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.color}
                      className="hover:opacity-80 transition-opacity duration-200"
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Statistics Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="glass-card p-4 rounded-xl border border-green-500/20">
              <div className="text-2xl md:text-3xl font-bold text-brand" style={{ color: '#007F73' }}>
                4,756
              </div>
              <div className="text-sm text-gray-400 mt-1">scored 320+</div>
            </div>
            <div className="glass-card p-4 rounded-xl border border-green-500/20">
              <div className="text-2xl md:text-3xl font-bold text-brand-light" style={{ color: '#00A396' }}>
                7,658
              </div>
              <div className="text-sm text-gray-400 mt-1">scored 300-319</div>
            </div>
            <div className="glass-card p-4 rounded-xl border border-yellow-500/20">
              <div className="text-2xl md:text-3xl font-bold text-yellow-400">
                1.24M
              </div>
              <div className="text-sm text-gray-400 mt-1">scored 250-299</div>
            </div>
            <div className="glass-card p-4 rounded-xl border border-red-500/20">
              <div className="text-2xl md:text-3xl font-bold text-red-400">
                98,318
              </div>
              <div className="text-sm text-gray-400 mt-1">scored below 200</div>
            </div>
          </div>

          {/* Key Insight */}
          <div className="p-6 bg-brand/5 border border-brand/10 rounded-xl">
            <h4 className="text-lg font-semibold text-white mb-2">
              Key Insight
            </h4>
            <p className="text-gray-300">
              Only <span className="text-brand font-bold" style={{ color: '#007F73' }}>12,414 students</span> scored above 300.
              If you're aiming for admission into a top university, anything below 300 can significantly reduce your chances.
            </p>
          </div>
        </div>

        {/* Mission Statement */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-center"
        >
          <div className="inline-block px-8 py-6 bg-gradient-to-r from-brand/20 to-transparent border border-brand/30 rounded-2xl">
            <h3 className="text-2xl md:text-3xl font-bold text-white mb-4">
              Our Mission: <span className="text-brand" style={{ color: '#007F73' }}>Help 10,000 Students Score Above 300</span>
            </h3>
            <p className="text-lg text-gray-300 max-w-2xl mx-auto mb-6">
              What's your plan to avoid being part of the 90% who fail to score above 200?
              Let us help you beat those odds.
            </p>
            <button className="px-8 py-4 bg-brand hover:bg-brand-dark text-white font-semibold rounded-xl text-lg transition-all duration-300 hover:scale-105"
              style={{ backgroundColor: '#007F73' }}>
              Join Our Mission
            </button>
          </div>
        </motion.div>

        {/* Full Breakdown Table */}
        <div className="mt-16 glass-card rounded-2xl border border-white/5 p-6">
          <h4 className="text-xl font-semibold text-white mb-6 text-center">
            Complete Score Distribution
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Score Range</th>
                  <th className="text-right py-3 px-4 text-gray-400 font-medium">Number of Students</th>
                  <th className="text-right py-3 px-4 text-gray-400 font-medium">Percentage</th>
                </tr>
              </thead>
              <tbody>
                {resultsData.map((item, index) => {
                  const percentage = ((item.students / totalStudents) * 100).toFixed(2);
                  return (
                    <tr key={index} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="py-3 px-4 text-white">
                        <div className="flex items-center gap-3">
                          <div className="h-3 w-3 rounded-sm" style={{ backgroundColor: item.color }} />
                          {item.scoreRange}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right text-gray-300 font-medium">
                        {item.students.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <span className="inline-block px-3 py-1 rounded-full text-sm font-medium"
                          style={{
                            backgroundColor: `${item.color}20`,
                            color: item.color
                          }}>
                          {percentage}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};

export default JambResultsBreakdown;