"use client";

import { useState, useMemo } from "react";
import {
  FiCheck,
  FiChevronDown,
  FiChevronUp,
  FiSearch,
  FiInfo,
} from "react-icons/fi";
import { Loader } from "../Loader";

interface SyllabusItemTwo {
  Topic: string;
  subTopic: string[];
}

interface SyllabusSelectorPropsTwo {
  syllabus: SyllabusItemTwo[];
  selectedTopics: Set<string>;
  selectedSubTopics: Set<string>;
  onTopicToggle: (topic: string) => void;
  onSubTopicToggle: (subTopic: string) => void;
  onSelectAll?: () => void;
  onClearAll?: () => void;
  handleSubmit: () => void;
  loading?: boolean;
}

interface SyllabusItem {
  id?: string; // topic ID from database
  Topic: string; // topic title
  subTopic: string[];
}

interface SyllabusSelectorProps {
  syllabus: SyllabusItem[];
  selectedTopics: Set<string>;
  selectedSubTopics: Set<string>;
  onTopicToggle: (topic: SyllabusItem) => void; // Now receives full topic object
  onSubTopicToggle: (subTopic: string) => void;
  onSelectAll: () => void;
  onClearAll: () => void;
  handleSubmit: () => void;
  loading: boolean;
}

export default function SyllabusSelector({
  syllabus,
  selectedTopics,
  selectedSubTopics,
  onTopicToggle,
  onSubTopicToggle,
  onSelectAll,
  onClearAll,
  handleSubmit,
  loading,
}: SyllabusSelectorPropsTwo) {
  const [expandedTopics, setExpandedTopics] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"all" | "selected">("all");
  const [isLoading, setIsLoading] = useState(false);

  const handleClick = async () => {
    setIsLoading(true);
    try {
      handleSubmit();
    } catch (error) {
    } finally {
      setIsLoading(false);
    }
  };

  const toggleTopic = (topic: string) => {
    const newExpanded = new Set(expandedTopics);
    if (newExpanded.has(topic)) {
      newExpanded.delete(topic);
    } else {
      newExpanded.add(topic);
    }
    setExpandedTopics(newExpanded);
  };

  const filteredSyllabus = useMemo(() => {
    if (!searchQuery.trim()) return syllabus;

    const query = searchQuery.toLowerCase();
    return syllabus.filter(
      (item) =>
        item.Topic.toLowerCase().includes(query) ||
        item.subTopic.some((sub) => sub.toLowerCase().includes(query)),
    );
  }, [syllabus, searchQuery]);

  const displayedSyllabus = useMemo(() => {
    if (viewMode === "selected") {
      return filteredSyllabus.filter(
        (item) =>
          selectedTopics.has(item.Topic) ||
          item.subTopic.some((sub) => selectedSubTopics.has(sub)),
      );
    }
    return filteredSyllabus;
  }, [filteredSyllabus, viewMode, selectedTopics, selectedSubTopics]);

  const isTopicSelected = (topic: string, subTopics: string[]) => {
    if (selectedTopics.has(topic)) return true;
    return subTopics.every((sub) => selectedSubTopics.has(sub));
  };

  const isTopicPartiallySelected = (topic: string, subTopics: string[]) => {
    if (selectedTopics.has(topic)) return false;
    return subTopics.some((sub) => selectedSubTopics.has(sub));
  };

  const getProgressForTopic = (subTopics: string[]) => {
    const selectedCount = subTopics.filter((sub) =>
      selectedSubTopics.has(sub),
    ).length;
    return subTopics.length > 0
      ? Math.round((selectedCount / subTopics.length) * 100)
      : 0;
  };

  return (
    <div className="space-y-4 bg-gray-900 text-gray-100 min-h-screen p-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex-1">
          <div className="relative max-w-md">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search topics or subtopics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-gray-800 rounded-lg p-1">
            <button
              onClick={() => setViewMode("all")}
              className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                viewMode === "all"
                  ? "bg-gray-700 text-blue-400 shadow-sm"
                  : "text-gray-400 hover:text-gray-300"
              }`}
            >
              All
            </button>
            <button
              onClick={() => setViewMode("selected")}
              className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                viewMode === "selected"
                  ? "bg-gray-700 text-blue-400 shadow-sm"
                  : "text-gray-400 hover:text-gray-300"
              }`}
            >
              Selected
            </button>
          </div>

          <div className="flex gap-2">
            {onSelectAll && (
              <button
                onClick={onSelectAll}
                className="px-3 py-1 text-sm bg-blue-900/30 text-blue-400 rounded-lg hover:bg-blue-900/50 transition-colors border border-blue-800/50"
              >
                Select All
              </button>
            )}
            {onClearAll && (
              <button
                onClick={onClearAll}
                className="px-3 py-1 text-sm bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 transition-colors border border-gray-700"
              >
                Clear All
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-3">
        {displayedSyllabus.map((item) => {
          const isSelected = isTopicSelected(item.Topic, item.subTopic);
          const isPartial = isTopicPartiallySelected(item.Topic, item.subTopic);
          const progress = getProgressForTopic(item.subTopic);
          const isExpanded = expandedTopics.has(item.Topic);

          return (
            <div
              key={item.Topic}
              className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden hover:border-gray-600 transition-colors"
            >
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => onTopicToggle(item.Topic)}
                      className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                        isSelected
                          ? "bg-blue-500 border-blue-500"
                          : isPartial
                            ? "bg-blue-900/50 border-blue-700"
                            : "border-gray-600 hover:border-blue-500"
                      }`}
                    >
                      {isSelected && <FiCheck className="text-white text-xs" />}
                      {isPartial && (
                        <div className="w-2 h-2 rounded-sm bg-blue-500" />
                      )}
                    </button>

                    <div>
                      <h3 className="font-semibold text-gray-100">
                        {item.Topic}
                      </h3>
                      {item.subTopic.length > 0 && (
                        <div className="flex items-center gap-3 mt-1">
                          <div className="flex items-center gap-2">
                            <div className="w-24 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-blue-500 rounded-full transition-all duration-300"
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                            <span className="text-xs text-gray-300">
                              {progress}%
                            </span>
                          </div>
                          <span className="text-xs text-gray-300">
                            {item.subTopic.length} subtopics
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {item.subTopic.length > 0 && (
                      <button
                        onClick={() => toggleTopic(item.Topic)}
                        className="p-1 hover:bg-gray-700 rounded-lg transition-colors text-gray-400 hover:text-gray-300"
                      >
                        {isExpanded ? (
                          <FiChevronUp className="text-gray-400" />
                        ) : (
                          <FiChevronDown className="text-gray-200" />
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {isExpanded && item.subTopic.length > 0 && (
                  <div className="mt-4 pl-8 space-y-2">
                    {item.subTopic.map((sub) => {
                      const isSubSelected = selectedSubTopics.has(sub);
                      return (
                        <div
                          key={sub}
                          className="flex items-center justify-between group"
                        >
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => onSubTopicToggle(sub)}
                              className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                                isSubSelected
                                  ? "bg-blue-500 border-blue-500"
                                  : "border-gray-600 hover:border-blue-500"
                              }`}
                            >
                              {isSubSelected && (
                                <FiCheck className="text-white text-[10px]" />
                              )}
                            </button>
                            <span className="text-sm text-gray-300">{sub}</span>
                          </div>
                          {isSubSelected && (
                            <span className="text-xs text-blue-300 font-medium px-2 py-1 bg-blue-900/30 rounded border border-blue-800/50">
                              Selected
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="sticky bottom-4 bg-gray-800 border border-gray-700 rounded-xl p-4 shadow-lg shadow-black/20">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-400">
              Selected: {selectedSubTopics.size} subtopics
            </p>
            <p className="text-xs text-gray-500">
              {selectedTopics.size} complete topics selected
            </p>
          </div>
          <button
            disabled={isLoading}
            onClick={handleClick}
            className="px-6 py-2 bg-blue-600 justify-center items-center flex text-white w-64 rounded-lg font-medium hover:bg-blue-500 transition-colors shadow-lg shadow-blue-900/30"
          >
            {loading || isLoading ? <Loader color="#fff" /> : "Start Test with Selected"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function SyllabusSelectorTwo({
  syllabus,
  selectedTopics,
  selectedSubTopics,
  onTopicToggle,
  onSubTopicToggle,
  onSelectAll,
  onClearAll,
  handleSubmit,
  loading,
}: SyllabusSelectorProps) {
  const [expandedTopics, setExpandedTopics] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"all" | "selected">("all");
  const [isLoading, setIsLoading] = useState(false);

  const handleClick = async () => {
    setIsLoading(true);
    try {
      await handleSubmit();
    } catch (error) {
    } finally {
      setIsLoading(false);
    }
  };

  const toggleTopic = (topic: string) => {
    const newExpanded = new Set(expandedTopics);
    if (newExpanded.has(topic)) {
      newExpanded.delete(topic);
    } else {
      newExpanded.add(topic);
    }
    setExpandedTopics(newExpanded);
  };

  const filteredSyllabus = useMemo(() => {
    if (!searchQuery.trim()) return syllabus;

    const query = searchQuery.toLowerCase();
    return syllabus.filter(
      (item) =>
        item.Topic.toLowerCase().includes(query) ||
        item.subTopic.some((sub) => sub.toLowerCase().includes(query)),
    );
  }, [syllabus, searchQuery]);

  const displayedSyllabus = useMemo(() => {
    if (viewMode === "selected") {
      return filteredSyllabus.filter(
        (item) =>
          selectedTopics.has(item.Topic) ||
          item.subTopic.some((sub) => selectedSubTopics.has(sub)),
      );
    }
    return filteredSyllabus;
  }, [filteredSyllabus, viewMode, selectedTopics, selectedSubTopics]);

  // Get the currently selected topic
  const selectedTopic = useMemo(() => {
    if (selectedTopics.size === 0) return null;
    return Array.from(selectedTopics)[0];
  }, [selectedTopics]);

  const isTopicSelected = (topic: string) => {
    return selectedTopics.has(topic);
  };

  const getProgressForTopic = (subTopics: string[]) => {
    const selectedCount = subTopics.filter((sub) =>
      selectedSubTopics.has(sub),
    ).length;
    return subTopics.length > 0
      ? Math.round((selectedCount / subTopics.length) * 100)
      : 0;
  };

  return (
    <div className="space-y-4 bg-gray-900 text-gray-100 min-h-screen p-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex-1">
          <div className="relative max-w-md">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search topics or subtopics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setViewMode("all")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              viewMode === "all"
                ? "bg-blue-600 text-white"
                : "bg-gray-800 text-gray-300 hover:bg-gray-700"
            }`}
          >
            All Topics
          </button>
          <button
            onClick={() => setViewMode("selected")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              viewMode === "selected"
                ? "bg-blue-600 text-white"
                : "bg-gray-800 text-gray-300 hover:bg-gray-700"
            }`}
          >
            Selected ({selectedTopics.size})
          </button>
        </div>
      </div>

      <div className="grid gap-3">
        {displayedSyllabus.map((item) => {
          const isSelected = isTopicSelected(item.Topic);
          const isDisabled = selectedTopic !== null && !isSelected;
          const progress = getProgressForTopic(item.subTopic);
          const isExpanded = expandedTopics.has(item.Topic);

          return (
            <div
              key={item.Topic}
              className={`bg-gray-800 rounded-xl border overflow-hidden transition-colors ${
                isSelected
                  ? "border-blue-500 ring-1 ring-blue-500"
                  : isDisabled
                    ? "border-gray-700 opacity-50"
                    : "border-gray-700 hover:border-gray-600"
              }`}
            >
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <button
                      onClick={() => !isDisabled && onTopicToggle(item)} // Pass the whole item, not just item.Topic
                      disabled={isDisabled}
                      className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                        isSelected
                          ? "bg-blue-500 border-blue-500"
                          : isDisabled
                            ? "border-gray-600 cursor-not-allowed"
                            : "border-gray-600 hover:border-blue-500"
                      }`}
                    >
                      {isSelected && <FiCheck className="text-white text-xs" />}
                    </button>

                    <div className="flex-1">
                      <h3
                        className={`font-semibold ${isSelected ? "text-blue-400" : "text-gray-100"}`}
                      >
                        {item.Topic}
                      </h3>
                      {item.subTopic.length > 0 && (
                        <div className="flex items-center gap-3 mt-1">
                          <div className="flex items-center gap-2">
                            <div className="w-24 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-blue-500 rounded-full transition-all duration-300"
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                            <span className="text-xs text-gray-300">
                              {progress}%
                            </span>
                          </div>
                          <span className="text-xs text-gray-300">
                            {item.subTopic.length} subtopics
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {item.subTopic.length > 0 && (
                      <button
                        onClick={() => toggleTopic(item.Topic)}
                        disabled={isDisabled}
                        className={`p-1 rounded-lg transition-colors ${
                          isDisabled
                            ? "text-gray-600 cursor-not-allowed"
                            : "hover:bg-gray-700 text-gray-400 hover:text-gray-300"
                        }`}
                      >
                        {isExpanded ? (
                          <FiChevronUp className="text-gray-400" />
                        ) : (
                          <FiChevronDown className="text-gray-200" />
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {isExpanded && item.subTopic.length > 0 && (
                  <div className="mt-4 pl-8 space-y-2">
                    {item.subTopic.map((sub) => {
                      const isSubSelected = selectedSubTopics.has(sub);
                      return (
                        <div
                          key={sub}
                          className={`flex items-center justify-between p-2 rounded-lg ${
                            isDisabled ? "opacity-50" : "hover:bg-gray-700/50"
                          }`}
                        >
                          <span className="text-sm text-gray-300">{sub}</span>
                          {isSubSelected && (
                            <span className="text-xs text-blue-300 font-medium px-2 py-1 bg-blue-900/30 rounded border border-blue-800/50">
                              Included
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="sticky bottom-4 bg-gray-800 border border-gray-700 rounded-xl p-4 shadow-lg shadow-black/20">
        <div className="flex items-center justify-between">
          <div>
            {selectedTopic ? (
              <div>
                <p className="text-sm text-gray-300">
                  Selected Topic:{" "}
                  <span className="text-blue-400 font-medium">
                    {selectedTopic}
                  </span>
                </p>
                <p className="text-xs text-gray-500">
                  {selectedSubTopics.size} subtopics included
                </p>
              </div>
            ) : (
              <div>
                <p className="text-sm text-gray-400">No topic selected</p>
                <p className="text-xs text-gray-500">
                  Select one topic to proceed
                </p>
              </div>
            )}
          </div>
          <button
            disabled={isLoading || selectedTopics.size === 0}
            onClick={handleClick}
            className={`px-6 py-2 rounded-lg font-medium transition-colors shadow-lg ${
              selectedTopics.size > 0
                ? "bg-blue-600 text-white hover:bg-blue-500 shadow-blue-900/30"
                : "bg-gray-700 text-gray-400 cursor-not-allowed"
            }`}
          >
            {isLoading ? <Loader color="#fff" /> : "Proceed to study"}
          </button>
        </div>
      </div>

      {/* Optional: Add a hint banner */}
      {!selectedTopic && (
        <div className="fixed top-4 right-4 bg-blue-900/50 border border-blue-700 rounded-lg p-3 shadow-lg max-w-xs">
          <div className="flex items-start gap-2">
            <FiInfo className="text-blue-400 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-blue-200">
              You can only select one topic at a time. Click on any topic to
              select it.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
