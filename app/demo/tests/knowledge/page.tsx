"use client";

import { useEffect, useState } from "react";
import SyllabusSelector from "@/components/dashboard/SyllabusSelector";
import { mathSyllabus, crsSyllabus, chemistrySyllabus } from "@/utils/syllabus";
import { fetchUserSubjects } from "@/lib/requests";
import { SectionLoader } from "@/components/dashboard/Preloader";
import {
  QuestionFilterV2,
  selectRandomQuestionsV2,
  selectRandomQuestionsStrict,
} from "@/lib/algorithm/questionSelector";
import { fetchSubjectQuestions, getUserId } from "../testLayout";
import { start } from "node:repl";

export default function KnowledgeTestPage() {
  const [selectedTopics, setSelectedTopics] = useState<Set<string>>(new Set());
  const [selectedSubTopics, setSelectedSubTopics] = useState<Set<string>>(
    new Set(),
  );

  type SubjectKey = keyof typeof syllabi;
  const [activeTab, setActiveTab] = useState("CHE");
  type Subject = { code: string; name: string };
  const [subjects, setSubjects] = useState<Subject[]>([
    {
      name: "Chemistry",
      code: "CHE",
    },
  ]);
  const [loading, setLoading] = useState(false);

  console.log("selectedTopics", selectedTopics);
  console.log("selectedSubTopics", selectedSubTopics);

  const syllabi = {
    CHE: chemistrySyllabus,
  };

  const startExam = async () => {
    setLoading(true);
    try {
      const filter: QuestionFilterV2 = {
        count: 40,
        topics: selectedTopics,
        subTopics: selectedSubTopics,
        subject: activeTab,
        ensureTopicDistribution: true, // Try to get questions from different topics
        ensureSubtopicDistribution: true, // Try to get questions from different subtopics
      };

      const allQuestions = await fetchSubjectQuestions(activeTab);

      const selectedQuestions = selectRandomQuestionsStrict(
        allQuestions,
        filter,
      );

      console.log("selectedQuestions", selectedQuestions);
      const userId = await getUserId();

      // 5. Create exam
      const payload = {
        subject: activeTab,
        count: selectedQuestions.length,
        questions: selectedQuestions,
        userId,
        testType: "KNOWLEDGE",
      };

      const res = await fetch("/api/exams/create", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success) {
        // Redirect to exam page
        window.location.href = `/take-exam/${data.examId}`;
      } else {
        alert(data.error || "Failed to create exam");
      }
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  const handleTopicToggle = (topic: string) => {
    const newSelected = new Set(selectedTopics);
    const syllabusItem = mathSyllabus.find((item) => item.Topic === topic);

    if (newSelected.has(topic)) {
      newSelected.delete(topic);
      // Also remove all subtopics of this topic
      const newSubTopics = new Set(selectedSubTopics);
      syllabusItem?.subTopic.forEach((sub) => newSubTopics.delete(sub));
      setSelectedSubTopics(newSubTopics);
    } else {
      newSelected.add(topic);
      // Select all subtopics of this topic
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
      // If removing last subtopic of a topic, deselect the topic too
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
      // If selecting all subtopics of a topic, select the topic too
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

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-300">
          Select Topics for Knowledge Test
        </h1>
        <p className="text-gray-400">
          Choose specific topics or subtopics you want to focus on
        </p>
      </div>

      {/* Tabs */}
      {subjects?.length > 0 ? (
        <div>
          <div
            className="flex space-x-2 p-1 mb-8 rounded-xl bg-opacity-10"
            style={{ backgroundColor: "rgba(62, 106, 225, 0.1)" }}
          >
            {subjects?.map((tab, index) => (
              <button
                key={index}
                onClick={() => setActiveTab(tab.code as "MATH" | "CRS" | "CHE")}
                className={`px-6 py-3 rounded-lg font-medium transition-colors ${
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

          <SyllabusSelector
            syllabus={syllabi["CHE"]}
            selectedTopics={selectedTopics}
            selectedSubTopics={selectedSubTopics}
            onTopicToggle={handleTopicToggle}
            onSubTopicToggle={handleSubTopicToggle}
            onSelectAll={handleSelectAll}
            onClearAll={handleClearAll}
            handleSubmit={startExam}
          />
        </div>
      ) : (
        <SectionLoader />
      )}
    </div>
  );
}
