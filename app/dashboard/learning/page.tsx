"use client";

import { useEffect, useState } from "react";
import { FiBookOpen, FiTarget, FiAward, FiRefreshCw } from "react-icons/fi";
import { fetchWithAutoRefresh } from "@/lib/refreshClient";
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
import { SyllabusSelectorTwo } from "@/components/dashboard/SyllabusSelector";
import { useRouter } from "next/navigation";

// Cache configuration
const CACHE_KEYS = {
  SUBJECTS: "cached_user_subjects",
  SYLLABI: "cached_syllabi",
  SUBJECTS_EXPIRY: "subjects_cache_expiry",
  SYLLABI_EXPIRY: "syllabi_cache_expiry",
};
const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

interface Subtopic {
  id: string;
  title: string;
  order: number | null;
  content: string;
  summary: string;
  keyTerms: any[];
  examTips: string;
  memoryTrick: string;
  html: string | null;
  topicId: string;
  createdAt: string;
  updatedAt: string;
}

interface Topic {
  id: string;
  title: string;
  content: string;
  order: number | null;
  createdAt: string;
  updatedAt: string;
  explanation: string;
  memoryTrick: string;
  syllabusId: string;
  subtopics: Subtopic[];
}

interface Syllabus {
  id: string;
  title: string;
  description: string | null;
  order: number | null;
  createdAt: string;
  updatedAt: string;
  subjectId: string;
  topics: Topic[];
}

type Subject = { code: string; name: string; id: string };

export default function LearningPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("all");
  const [userProgress, setUserProgress] = useState([]);
  const [topicsCompletion, setTopicsCompletion] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const router = useRouter();

  const [selectedTopics, setSelectedTopics] = useState<Set<string>>(new Set());
  const [selectedSubTopics, setSelectedSubTopics] = useState<Set<string>>(
    new Set(),
  );

  const [activeTab, setActiveTab] = useState("");
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const [syllabi, setSyllabi] = useState<Syllabus[]>([]);

  const syllabii = {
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

  // Handle mounting state
  useEffect(() => {
    setMounted(true);
  }, []);

  const startExam = async () => {
    if (!selectedTopicId) return;

    setLoading(true);
    try {
      await router.push(`learning/${selectedTopicId}`);
    } catch (error) {
      console.error("Navigation error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleTopicToggle = (topic: any) => {
    const newSelected = new Set(selectedTopics);

    if (newSelected.has(topic.Topic)) {
      newSelected.delete(topic.Topic);
      const newSubTopics = new Set(selectedSubTopics);
      topic.subTopic.forEach((sub: string) => newSubTopics.delete(sub));
      setSelectedSubTopics(newSubTopics);
      setSelectedTopicId(null);
    } else {
      newSelected.clear();
      newSelected.add(topic.Topic);

      const newSubTopics = new Set(selectedSubTopics);
      topic.subTopic.forEach((sub: string) => newSubTopics.add(sub));
      setSelectedSubTopics(newSubTopics);

      setSelectedTopicId(topic.id);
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
          setSelectedTopicId(null);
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
    setSelectedTopicId(null);
  };

  // Cache helper functions
  const isCacheValid = (expiryKey: string): boolean => {
    try {
      const expiryTime = localStorage.getItem(expiryKey);
      if (!expiryTime) return false;
      return Date.now() < parseInt(expiryTime);
    } catch (error) {
      return false;
    }
  };

  const getCachedData = <T,>(key: string): T | null => {
    try {
      const cached = localStorage.getItem(key);
      if (!cached) return null;

      const parsed = JSON.parse(cached) as T;
      return parsed;
    } catch (error) {
      console.error(`Error reading from cache (${key}):`, error);
      return null;
    }
  };

  const cacheData = <T,>(key: string, expiryKey: string, data: T) => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      localStorage.setItem(expiryKey, (Date.now() + CACHE_DURATION).toString());
    } catch (error) {
      console.error(`Error saving to cache (${key}):`, error);
    }
  };

  // Add refresh function
  const refreshData = async () => {
    setIsRefreshing(true);
    try {
      // Clear the cache for both subjects and syllabi
      localStorage.removeItem(CACHE_KEYS.SUBJECTS);
      localStorage.removeItem(CACHE_KEYS.SUBJECTS_EXPIRY);
      localStorage.removeItem(CACHE_KEYS.SYLLABI);
      localStorage.removeItem(CACHE_KEYS.SYLLABI_EXPIRY);
      
      // Clear current state
      setSubjects([]);
      setSyllabi([]);
      
      // Fetch fresh data
      await getSubjects();
    } catch (error) {
      console.error("Error refreshing data:", error);
    } finally {
      setIsRefreshing(false);
    }
  };

  const getSubjects = async () => {
    setInitialLoading(true);

    try {
      // Check cache first
      if (isCacheValid(CACHE_KEYS.SUBJECTS_EXPIRY)) {
        const cachedSubjects = getCachedData<Subject[]>(CACHE_KEYS.SUBJECTS);
        if (cachedSubjects && cachedSubjects.length > 0) {
          console.log("Using cached subjects");
          setSubjects(cachedSubjects);
          setActiveTab(cachedSubjects[0]?.code || "");

          // Try to get cached syllabi too
          if (isCacheValid(CACHE_KEYS.SYLLABI_EXPIRY)) {
            const cachedSyllabi = getCachedData<Syllabus[]>(CACHE_KEYS.SYLLABI);
            if (cachedSyllabi && cachedSyllabi.length > 0) {
              console.log("Using cached syllabi");
              setSyllabi(cachedSyllabi);
              setInitialLoading(false);
              return;
            }
          }

          // If no cached syllabi, fetch them
          await fetchSyllabi(cachedSubjects);
          setInitialLoading(false);
          return;
        }
      }

      // If cache is invalid, fetch fresh data
      console.log("Fetching fresh subjects from API");
      const data = await fetchUserSubjects();
      console.log(data, "fetchUserSubject");

      if (data && data.length > 0) {
        setSubjects(data);
        setActiveTab(data[0]?.code || "");

        // Cache the subjects
        cacheData(CACHE_KEYS.SUBJECTS, CACHE_KEYS.SUBJECTS_EXPIRY, data);

        // Fetch and cache syllabi
        await fetchSyllabi(data);
      }
    } catch (error) {
      console.error("Error fetching subjects:", error);

      // Try to use expired cache as fallback
      const expiredSubjects = getCachedData<Subject[]>(CACHE_KEYS.SUBJECTS);
      if (expiredSubjects && expiredSubjects.length > 0) {
        console.log("Using expired subjects as fallback");
        setSubjects(expiredSubjects);
        setActiveTab(expiredSubjects[0]?.code || "");

        const expiredSyllabi = getCachedData<Syllabus[]>(CACHE_KEYS.SYLLABI);
        if (expiredSyllabi && expiredSyllabi.length > 0) {
          setSyllabi(expiredSyllabi);
        }
      }
    } finally {
      setInitialLoading(false);
    }
  };

  const fetchSyllabi = async (subjectsData: Subject[]) => {
    try {
      // Check cache first
      if (isCacheValid(CACHE_KEYS.SYLLABI_EXPIRY)) {
        const cachedSyllabi = getCachedData<Syllabus[]>(CACHE_KEYS.SYLLABI);
        if (cachedSyllabi && cachedSyllabi.length > 0) {
          console.log("Using cached syllabi");
          setSyllabi(cachedSyllabi);
          return;
        }
      }

      // Fetch from API
      console.log("Fetching fresh syllabi from API");
      const res = await fetch(`/api/syllabi`, {
        method: "POST",
        body: JSON.stringify({ codes: subjectsData }),
        credentials: "include",
      });

      const syllabusData = await res.json();
      console.log(syllabusData, "syllabusData");

      if (res.ok && syllabusData) {
        setSyllabi(syllabusData);
        cacheData(CACHE_KEYS.SYLLABI, CACHE_KEYS.SYLLABI_EXPIRY, syllabusData);
      }
    } catch (error) {
      console.error("Error fetching syllabi:", error);

      // Try expired cache as fallback
      const expiredSyllabi = getCachedData<Syllabus[]>(CACHE_KEYS.SYLLABI);
      if (expiredSyllabi && expiredSyllabi.length > 0) {
        setSyllabi(expiredSyllabi);
      }
    }
  };

  useEffect(() => {
    getSubjects();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      const res = await fetchWithAutoRefresh("/api/witty-auth/check", {
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        const userId = data.userId;

        // Fetch other data in parallel
        await Promise.all([
          fetch(`/api/users/info/${userId}`)
            .then((res) => res.json())
            .then((data) => setSubjects(data))
            .catch((error) => console.error("Error fetching progress:", error)),

          fetch(`/api/progress/${userId}`)
            .then((res) => res.json())
            .then((data) => setUserProgress(data))
            .catch((error) => console.error("Error fetching progress:", error)),

          fetch(`/api/topics/completion/${userId}`)
            .then((res) => res.json())
            .then((data) => setTopicsCompletion(data))
            .catch((error) =>
              console.error("Error fetching topics completion:", error),
            ),

          fetch("/api/leaders")
            .then((res) => res.json())
            .then((data) => setLeaderboard(data))
            .catch((error) =>
              console.error("Error fetching leaderboard:", error),
            ),

          fetch(`/api/sessions/${userId}`)
            .then((res) => res.json())
            .then((data) => setSessions(data))
            .catch((error) => console.error("Error fetching sessions:", error)),
        ]);
      }
    };

    fetchData();
    console.log("user-progress", userProgress);
    console.log("topic completion", topicsCompletion);
  }, []);

  const getActiveSyllabus = () => {
    if (!activeTab || !syllabi.length) return [];

    const selectedSubject = subjects.find((s) => s.code === activeTab);

    if (!selectedSubject) return [];

    const subjectSyllabus = syllabi.find(
      (s) => s.subjectId === selectedSubject.id,
    );

    if (!subjectSyllabus) return [];

    return subjectSyllabus.topics.map((topic) => ({
      id: topic.id,
      Topic: topic.title,
      subTopic: topic.subtopics.map((st) => st.title),
    }));
  };

  // Don't render anything until mounted to prevent hydration mismatch
  if (!mounted) {
    return (
      <div className="lg:col-span-3 min-h-[400px] flex items-center justify-center">
        <SectionLoader />
      </div>
    );
  }

  // Return only the content for lg:col-span-3
  return (
    <div className="lg:col-span-3 space-y-6">
      {/* Hero Section */}
      <div
        className="rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #0C0F15 0%, #171A20 100%)",
          border: "1px solid rgba(62, 106, 225, 0.3)",
        }}
      >
        {/* Static background elements */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full opacity-50 sm:opacity-100"
              style={{
                width: `${120 + i * 60}px`,
                height: `${120 + i * 60}px`,
                background: `radial-gradient(circle, rgba(62, 106, 225, 0.1) 0%, transparent 70%)`,
                top: `${-30 + i * 40}px`,
                right: `${-30 + i * 30}px`,
              }}
            />
          ))}
        </div>

        <div className="relative z-10">
          <div className="flex items-center mb-3 sm:mb-4">
            <FiBookOpen
              className="text-2xl sm:text-3xl mr-2 sm:mr-3 flex-shrink-0"
              style={{ color: "#3E6AE1" }}
            />
            <h1
              className="text-2xl sm:text-3xl md:text-4xl font-bold bg-clip-text text-transparent break-words"
              style={{
                backgroundImage: "linear-gradient(90deg, #3E6AE1, #667EEA)",
              }}
            >
              Smart Learning Hub
            </h1>
          </div>
          <p className="text-base sm:text-lg md:text-xl opacity-80 max-w-2xl">
            Interactive lessons designed for modern learners. Read less,
            understand more.
          </p>

          <div className="flex flex-wrap items-center gap-3 sm:gap-6 mt-4 sm:mt-6">
            <div className="flex items-center text-sm sm:text-base">
              <FiTarget
                className="mr-1.5 sm:mr-2 flex-shrink-0"
                style={{ color: "#10B981" }}
              />
              <span>Personalized Path</span>
            </div>
            <div className="flex items-center text-sm sm:text-base">
              <FiAward
                className="mr-1.5 sm:mr-2 flex-shrink-0"
                style={{ color: "#FFD700" }}
              />
              <span>Gamified Progress</span>
            </div>
          </div>
        </div>
      </div>

      {/* Featured Topics */}
      {!initialLoading && subjects?.length > 0 ? (
        <div className="w-full">
          {/* Subject Tabs with Refresh Button */}
          <div className="flex items-center gap-2 mb-4 sm:mb-6 md:mb-8">
            <div
              className="flex overflow-x-auto hide-scrollbar space-x-1 sm:space-x-2 p-1 rounded-xl bg-opacity-10 flex-grow"
              style={{ backgroundColor: "rgba(62, 106, 225, 0.1)" }}
            >
              {subjects?.map((tab, index) => (
                <button
                  key={index}
                  onClick={() => setActiveTab(tab.code)}
                  className={`px-4 sm:px-5 md:px-6 py-2 sm:py-2.5 md:py-3 rounded-lg font-medium text-sm sm:text-base whitespace-nowrap transition-colors flex-shrink-0 ${
                    activeTab === tab.code
                      ? "text-white"
                      : "text-opacity-70 hover:text-opacity-100"
                  }`}
                  style={{
                    backgroundColor:
                      activeTab === tab.code ? "#3E6AE1" : "transparent",
                  }}
                >
                  {tab.name}
                </button>
              ))}
            </div>
            
            {/* Refresh Button */}
            <button
              onClick={refreshData}
              disabled={isRefreshing}
              className="p-2 sm:p-2.5 rounded-lg bg-opacity-10 hover:bg-opacity-20 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
              style={{ backgroundColor: "rgba(62, 106, 225, 0.1)" }}
              title="Refresh syllabus data"
            >
              <FiRefreshCw 
                className={`w-5 h-5 sm:w-6 sm:h-6 ${isRefreshing ? 'animate-spin' : ''}`}
                style={{ color: "#3E6AE1" }}
              />
            </button>
          </div>

          {syllabi.length > 0 && activeTab && (
            <div className="w-full">
              <SyllabusSelectorTwo
                syllabus={getActiveSyllabus()}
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
          )}
        </div>
      ) : (
        <div className="w-full flex justify-center py-12">
          <SectionLoader />
        </div>
      )}

      {/* Hide scrollbar utility class */}
      <style jsx>{`
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}