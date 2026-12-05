"use client";

import { useEffect, useState } from "react";
import SyllabusSelector from "@/components/dashboard/SyllabusSelector";
import {
  mathSyllabus,
  crsSyllabus,
  chemistrySyllabus,
  litSyllabus,
  comSyllabus,
  phySyllabus,
  accountSyllabus,
  biosyllabus,
  govSyllabus,
  geoSyllabus,
  econSyllabus,
  agric,
  englishSyllabus,
} from "@/utils/syllabus";
import { fetchUserSubjects } from "@/lib/requests";
import { SectionLoader } from "@/components/dashboard/Preloader";
import {
  QuestionFilterV2,
  selectRandomQuestionsStrict,
} from "@/lib/algorithm/questionSelector";
import { fetchSubjectQuestions, getUserId } from "../testLayout";

// Cache keys
const SUBJECTS_CACHE_KEY = 'cached_user_subjects';
const CACHE_EXPIRY_KEY = 'subjects_cache_expiry';
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes in milliseconds

export default function KnowledgeTestPage() {
  const [selectedTopics, setSelectedTopics] = useState<Set<string>>(new Set());
  const [selectedSubTopics, setSelectedSubTopics] = useState<Set<string>>(
    new Set(),
  );

  type SubjectKey = keyof typeof syllabi;
  const [activeTab, setActiveTab] = useState<SubjectKey>("ENG");
  type Subject = { code: string; name: string };
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressStatus, setProgressStatus] = useState("");

  console.log("selectedTopics", selectedTopics);
  console.log("selectedSubTopics", selectedSubTopics);

  const syllabi = {
    MATH: mathSyllabus,
    CRS: crsSyllabus,
    CHE: chemistrySyllabus,
    LIT: litSyllabus,
    COM: comSyllabus,
    ACCT: accountSyllabus,
    AGRIC: agric,
    GEO: geoSyllabus,
    GOV: govSyllabus,
    PHY: phySyllabus,
    ECO: econSyllabus,
    BIO: biosyllabus,
    ENG: englishSyllabus,
  };

  const startExam = async () => {
    setLoading(true);
    setProgress(0);
    setProgressStatus("Initializing...");
    
    try {
      // Step 1: Fetch questions
      setProgressStatus("Fetching questions...");
      setProgress(15);
      
      const allQuestions = await fetchSubjectQuestions(activeTab);
      
      // Step 2: Process and filter questions
      setProgressStatus("Processing questions...");
      setProgress(30);
      
      const filter: QuestionFilterV2 = {
        count: 40,
        topics: selectedTopics,
        subTopics: selectedSubTopics,
        subject: activeTab,
        ensureTopicDistribution: true,
        ensureSubtopicDistribution: true,
      };

      // Simulate progress while selecting questions
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev < 60) {
            return prev + 5;
          }
          return prev;
        });
      }, 100);
      
      setProgressStatus("Selecting questions based on your topics...");
      const selectedQuestions = selectRandomQuestionsStrict(
        allQuestions,
        filter,
      );
      
      clearInterval(progressInterval);
      setProgress(65);
      setProgressStatus("Preparing exam...");
      
      console.log("selectedQuestions", selectedQuestions);
      const userId = await getUserId();

      // Step 3: Create exam
      setProgressStatus("Creating exam...");
      setProgress(75);
      
      const payload = {
        subject: activeTab,
        count: selectedQuestions.length,
        questions: selectedQuestions,
        userId,
        testType: "KNOWLEDGE",
      };

      setProgress(85);
      setProgressStatus("Saving exam...");
      
      const res = await fetch("/api/exams/create", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      setProgress(95);
      setProgressStatus("Redirecting to exam...");
      
      const data = await res.json();

      if (data.success) {
        setProgress(100);
        setTimeout(() => {
          window.location.href = `/take-exam/${data.examId}`;
        }, 500);
      } else {
        alert(data.error || "Failed to create exam");
        setLoading(false);
        setProgress(0);
      }
    } catch (error) {
      console.error("Error starting exam:", error);
      alert("Failed to start exam. Please try again.");
      setLoading(false);
      setProgress(0);
    }
  };

  const handleTopicToggle = (topic: string) => {
    const newSelected = new Set(selectedTopics);
    const syllabusItem = mathSyllabus.find((item) => item.Topic === topic);

    if (newSelected.has(topic)) {
      newSelected.delete(topic);
      const newSubTopics = new Set(selectedSubTopics);
      syllabusItem?.subTopic.forEach((sub) => newSubTopics.delete(sub));
      setSelectedSubTopics(newSubTopics);
    } else {
      newSelected.add(topic);
      const newSubTopics = new Set(selectedSubTopics);
      syllabusItem?.subTopic.forEach((sub) => newSubTopics.add(sub));
      setSelectedSubTopics(newSubTopics);
    }
    setSelectedTopics(newSelected);
  };

  const handleSubTopicToggle = (subTopic: string) => {
    const newSelected = new Set(selectedSubTopics);

    if (newSelected.has(subTopic)) {
      newSelected.delete(subTopic);
      const topic = mathSyllabus.find((item) =>
        item.subTopic.includes(subTopic),
      );
      if (topic) {
        const hasOtherSelected = topic.subTopic.some(
          (sub) => sub !== subTopic && newSelected.has(sub),
        );
        if (!hasOtherSelected) {
          const newTopics = new Set(selectedTopics);
          newTopics.delete(topic.Topic);
          setSelectedTopics(newTopics);
        }
      }
    } else {
      newSelected.add(subTopic);
      const topic = mathSyllabus.find((item) =>
        item.subTopic.includes(subTopic),
      );
      if (topic) {
        const allSelected = topic.subTopic.every((sub) =>
          sub === subTopic ? true : selectedSubTopics.has(sub),
        );
        if (allSelected) {
          const newTopics = new Set(selectedTopics);
          newTopics.add(topic.Topic);
          setSelectedTopics(newTopics);
        }
      }
    }

    setSelectedSubTopics(newSelected);
  };

  const handleSelectAll = () => {
    const allTopics = new Set(mathSyllabus.map((item) => item.Topic));
    const allSubTopics = new Set(mathSyllabus.flatMap((item) => item.subTopic));
    setSelectedTopics(allTopics);
    setSelectedSubTopics(allSubTopics);
  };

  const handleClearAll = () => {
    setSelectedTopics(new Set());
    setSelectedSubTopics(new Set());
  };

  // Check if cache is valid
  const isCacheValid = (): boolean => {
    try {
      const expiryTime = localStorage.getItem(CACHE_EXPIRY_KEY);
      if (!expiryTime) return false;
      
      return Date.now() < parseInt(expiryTime);
    } catch (error) {
      return false;
    }
  };

  // Get subjects from cache with type safety
  const getCachedSubjects = (): Subject[] | null => {
    try {
      const cached = localStorage.getItem(SUBJECTS_CACHE_KEY);
      if (!cached) return null;
      
      const parsed = JSON.parse(cached) as Subject[];
      
      // Validate that the parsed data matches our Subject type
      if (Array.isArray(parsed) && parsed.every(item => 
        typeof item === 'object' && 
        item !== null && 
        'code' in item && 
        'name' in item &&
        typeof item.code === 'string' &&
        typeof item.name === 'string'
      )) {
        return parsed;
      }
      
      // If validation fails, clear invalid cache
      localStorage.removeItem(SUBJECTS_CACHE_KEY);
      localStorage.removeItem(CACHE_EXPIRY_KEY);
      return null;
    } catch (error) {
      console.error("Error reading from cache:", error);
      return null;
    }
  };

  // Type guard to check if a string is a valid SubjectKey
  const isValidSubjectKey = (code: string): code is SubjectKey => {
    return code in syllabi;
  };

  // Save subjects to cache
  const cacheSubjects = (subjectsData: Subject[]) => {
    try {
      localStorage.setItem(SUBJECTS_CACHE_KEY, JSON.stringify(subjectsData));
      localStorage.setItem(CACHE_EXPIRY_KEY, (Date.now() + CACHE_DURATION).toString());
    } catch (error) {
      console.error("Error saving to cache:", error);
    }
  };

  const getSubjects = async () => {
    // Check cache first
    if (isCacheValid()) {
      const cachedSubjects = getCachedSubjects();
      if (cachedSubjects && cachedSubjects.length > 0) {
        console.log("Using cached subjects:", cachedSubjects);
        setSubjects(cachedSubjects);
        
        // Only set active tab if the cached subject code is valid
        const firstSubjectCode = cachedSubjects[0].code;
        if (isValidSubjectKey(firstSubjectCode)) {
          setActiveTab(firstSubjectCode);
        } else {
          // If invalid, set default
          setActiveTab("ENG");
        }
        return;
      }
    }

    // If cache is invalid or empty, fetch from API
    try {
      console.log("Fetching fresh subjects from API");
      const data = await fetchUserSubjects();
      console.log(data, "fetchUserSubject");
      
      if (data && data.length > 0) {
        setSubjects(data);
        
        // Only set active tab if the subject code is valid
        const firstSubjectCode = data[0].code;
        if (isValidSubjectKey(firstSubjectCode)) {
          setActiveTab(firstSubjectCode);
        } else {
          setActiveTab("ENG");
        }
        
        // Cache the fresh data
        cacheSubjects(data);
      }
    } catch (error) {
      console.error("Error fetching subjects:", error);
      
      // If API fails, try to use expired cache as fallback
      const expiredCache = getCachedSubjects();
      if (expiredCache && expiredCache.length > 0) {
        console.log("Using expired cache as fallback");
        setSubjects(expiredCache);
        
        // Only set active tab if the expired subject code is valid
        const firstSubjectCode = expiredCache[0].code;
        if (isValidSubjectKey(firstSubjectCode)) {
          setActiveTab(firstSubjectCode);
        } else {
          setActiveTab("ENG");
        }
      }
    }
  };

  useEffect(() => {
    getSubjects();
  }, []);

  return (
    <div className="p-6">
      {/* Progress Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-8 max-w-md w-full mx-4">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Starting Knowledge Test
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {progressStatus}
              </p>
            </div>
            
            {/* Progress Bar */}
            <div className="mb-4">
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Loading Progress
                </span>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {Math.round(progress)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
                <div 
                  className="bg-blue-600 h-2.5 rounded-full transition-all duration-300 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
            
            {/* Loading Animation */}
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          </div>
        </div>
      )}

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-300">
          Select Topics for Knowledge Test
        </h1>
        <p className="text-gray-400">
          Choose specific topics or subtopics you want to focus on
        </p>
      </div>

      {subjects?.length > 0 ? (
        <div>
          <div
            className="flex space-x-2 p-1 mb-8 rounded-xl bg-opacity-10 overflow-x-auto"
            style={{ backgroundColor: "rgba(62, 106, 225, 0.1)" }}
          >
            {subjects?.map((tab, index) => {
              // Only render tab if its code is a valid SubjectKey
              if (!isValidSubjectKey(tab.code)) {
                console.warn(`Invalid subject code: ${tab.code}`);
                return null;
              }
              
              return (
                <button
                  key={index}
                  onClick={() => setActiveTab(tab.code as SubjectKey)}
                  className={`px-6 py-3 rounded-lg font-medium transition-colors whitespace-nowrap ${
                    activeTab === tab.code
                      ? "text-white"
                      : "text-opacity-70 hover:text-opacity-100"
                  }`}
                  style={{
                    backgroundColor:
                      activeTab === tab.code ? "#3E6AE1" : "transparent",
                  }}
                  disabled={loading}
                >
                  {tab.name}
                </button>
              );
            })}
          </div>

          <SyllabusSelector
            syllabus={syllabi[activeTab]}
            selectedTopics={selectedTopics}
            selectedSubTopics={selectedSubTopics}
            onTopicToggle={handleTopicToggle}
            onSubTopicToggle={handleSubTopicToggle}
            onSelectAll={handleSelectAll}
            onClearAll={handleClearAll}
            handleSubmit={startExam}
            loading={loading}
          />
        </div>
      ) : (
        <SectionLoader />
      )}
    </div>
  );
}