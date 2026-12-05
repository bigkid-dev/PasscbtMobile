"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UIExam, UIQuestion, CLASSES, SUBJECTS, FormExam } from "@/utils/types";
import { storageUtils } from "@/utils/storage";
import { dbUtils } from "@/lib/action";
import QuestionTextEditor from "@/components/QuestionTextEditor";
import PromptHelper from "@/components/PromptHelper";
import PromptInstructions from "@/components/InstructionBlock";

export default function UploadExamPage() {
  const router = useRouter();
  const [exam, setExam] = useState<FormExam>({
    title: "",
    subject: "",
    class: "JSS1",
    timeLimit: 60,
    startTime: "",
    topic: "",
    endTime: "",
    questions: [],
    isPublished: false,
  });

  const [currentQuestion, setCurrentQuestion] = useState<string>("");

  const handleExamChange = (field: keyof UIExam, value: any) => {
    setExam((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubjectChange = (field: keyof UIExam, value: string) => {
    setExam((prev) => ({ ...prev, [field]: value }));
  };

  const handleQuestionChange = (value: any) => {
    setCurrentQuestion(value);
  };

  // const handleOptionChange = (index: number, value: string) => {
  //   const newOptions = [...(currentQuestion.options || ["", "", "", ""])];
  //   newOptions[index] = value;
  //   setCurrentQuestion((prev) => ({ ...prev, options: newOptions }));
  // };

  const addQuestion = () => {
    if (!currentQuestion) {
      alert("Please Paste in the question fields");
      return;
    }
    const formattedQuestion = currentQuestion
      .replace(/<[^>]+>/g, "") // remove all HTML tags
      .replace(/&nbsp;/g, " ") // replace HTML spaces
      .trim();

    console.log(currentQuestion);
    const allQuestion: UIQuestion[] = JSON.parse(formattedQuestion);
    console.log(allQuestion);
    setExam((prev) => ({
      ...prev,
      questions: allQuestion,
    }));

    // setCurrentQuestion({
    //   text: "",
    //   options: ["", "", "", ""],
    //   correctAnswer: 0,
    // });
  };

  const removeQuestion = (index: number) => {
    setExam((prev) => ({
      ...prev,
      questions: prev.questions.filter((_, i) => i !== index),
    }));
  };

  async function createExamOnClient(data: FormExam) {
    const payload = {
      ...data,
      startTime: new Date(data.startTime).toISOString(),
      endTime: new Date(data.endTime).toISOString(),
    };

    const res = await fetch("/api/exams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) throw new Error("Failed to save exam");
    return res.json();
  }

  const saveExam = async () => {
    if (
      !exam.title ||
      !exam.subject ||
      !exam.startTime ||
      !exam.endTime ||
      exam.questions.length === 0
    ) {
      alert("Please fill in all required fields and add at least one question");
      return;
    }

    const payload: FormExam = {
      title: exam.title,
      subject: exam.subject,
      topic: exam.topic,
      class: exam.class,
      timeLimit: exam.timeLimit,
      startTime: exam.startTime,
      endTime: exam.endTime,
      isPublished: false,
      questions: exam.questions,
    };

    await createExamOnClient(payload);

    alert("Exam created successfully!");
    router.push("/manage-exams");
  };

  const handleCopyToClipboard = async () => {};

  return (
    <div className="max-w-4xl mx-auto">
      <PromptHelper />
      <PromptInstructions />

      <h1 className="text-3xl mt-8  font-bold text-gray-900 mb-8">
        Create New Exam
      </h1>

      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Exam Details</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Exam Title *
            </label>
            <input
              type="text"
              value={exam.title || ""}
              onChange={(e) => handleExamChange("title", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter exam title"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Subject *
            </label>
            <select
              value={exam.subject || "BST"}
              onChange={(e) => handleSubjectChange("subject", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {SUBJECTS.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Class *
            </label>
            <select
              value={exam.class || "JSS1"}
              onChange={(e) => handleExamChange("class", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {CLASSES.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Time Limit (minutes) *
            </label>
            <input
              type="number"
              value={exam.timeLimit || 60}
              onChange={(e) =>
                handleExamChange("timeLimit", parseInt(e.target.value))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              min="1"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Start Time *
            </label>
            <input
              type="datetime-local"
              value={exam.startTime || ""}
              onChange={(e) => handleExamChange("startTime", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              End Time *
            </label>
            <input
              type="datetime-local"
              value={exam.endTime || ""}
              onChange={(e) => handleExamChange("endTime", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Add Question</h2>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Question Text *
          </label>
          <QuestionTextEditor
            placeholder="Enter question text"
            value={currentQuestion || ""}
            onChange={(value) => handleQuestionChange(value)}
          />
          {/* <textarea
            value={currentQuestion.text || ""}
            onChange={(e) => handleQuestionChange("text", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={3}
            placeholder="Enter question text"
          /> */}
        </div>

        {/* <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {[0, 1, 2, 3].map((index) => (
            <div key={index}>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Option {String.fromCharCode(65 + index)} *
              </label>
              <input
                type="text"
                value={currentQuestion.options?.[index] || ""}
                onChange={(e) => handleOptionChange(index, e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder={`Enter option ${String.fromCharCode(65 + index)}`}
              />
            </div>
          ))}
        </div> */}

        {/* <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Correct Answer *
          </label>
          <select
            value={currentQuestion.correctAnswer || 0}
            onChange={(e) =>
              handleQuestionChange("correctAnswer", parseInt(e.target.value))
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {[0, 1, 2, 3].map((index) => (
              <option key={index} value={index}>
                Option {String.fromCharCode(65 + index)}
              </option>
            ))}
          </select>
        </div> */}

        <button
          onClick={addQuestion}
          className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md transition-colors"
        >
          Add Question
        </button>
      </div>

      {exam.questions && exam.questions.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">
            Questions ({exam.questions.length})
          </h2>

          {exam.questions.map((question, index) => (
            <div
              key={index}
              className="border-b border-gray-200 pb-4 mb-4 last:border-b-0"
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-medium text-gray-900">
                  {index + 1}. {question.text}
                </h3>
                <button
                  onClick={() => removeQuestion(index)}
                  className="text-red-500 hover:text-red-700 text-sm"
                >
                  Remove
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                {question.options.map((option, optIndex) => (
                  <div
                    key={optIndex}
                    className={`p-2 rounded ${
                      optIndex === question.correctAnswer
                        ? "bg-green-100 text-green-800"
                        : "bg-gray-100"
                    }`}
                  >
                    {String.fromCharCode(65 + optIndex)}. {option}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-4">
        <button
          onClick={saveExam}
          className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-md font-medium transition-colors"
        >
          Save Exam
        </button>
        <button
          onClick={() => router.push("/")}
          className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-md font-medium transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
