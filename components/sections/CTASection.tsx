// CTASection.js
const CTASection = () => {
  return (
    <section className="py-32 px-8 text-center bg-yellow-500 text-white">
      <h2 className="text-3xl sm:text-4xl font-semibold mb-6">
        Ready to Stop Guessing and Start Preparing Like a Winner?
      </h2>
      <p className="text-lg sm:text-xl mb-8 max-w-2xl mx-auto">
        Take advantage of this opportunity now. Sign up and start your journey to success!
      </p>
      <div className="flex justify-center space-x-8">
        <button className="bg-blue-800 py-3 px-12 rounded-full text-lg shadow-lg hover:bg-blue-900 transition-all duration-300">
          Start Free Trial
        </button>
        <button className="border-2 border-blue-800 py-3 px-12 rounded-full text-lg text-blue-800 hover:bg-blue-800 hover:text-white transition-all duration-300">
          Contact Us for More Info
        </button>
      </div>
    </section>
  );
};

export default CTASection;
