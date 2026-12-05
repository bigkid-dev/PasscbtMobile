"use client";

import { useState, useEffect } from "react";

interface Subject {
  id: string;
  name: string;
  code: string;
}

interface Topic {
  id: string;
  title: string;
  order: number | null;
  subtopics?: {
    id: string;
    title: string;
  }[];
}

export default function NotePasteUploader() {
  const [jsonInput, setJsonInput] = useState("");
  const [topicId, setTopicId] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error" | "info" | null;
    message: string;
    details?: string;
  }>({ type: null, message: "" });
  const [preview, setPreview] = useState<any>(null);

  // State for subjects and topics
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loadingSubjects, setLoadingSubjects] = useState(true);
  const [loadingTopics, setLoadingTopics] = useState(false);

  // Fetch subjects on component mount
  useEffect(() => {
    fetchSubjects();
  }, []);

  // Fetch topics when subject changes
  useEffect(() => {
    if (selectedSubject) {
      fetchTopics(selectedSubject);
    } else {
      setTopics([]);
      setTopicId("");
    }
  }, [selectedSubject]);

  const fetchSubjects = async () => {
    try {
      setLoadingSubjects(true);
      const response = await fetch("/admin/api/subjects");
      const data = await response.json();
      console.log(data);
      setSubjects(data);
    } catch (error) {
      console.error("Error fetching subjects:", error);
      setStatus({
        type: "error",
        message: "Failed to load subjects",
      });
    } finally {
      setLoadingSubjects(false);
    }
  };

  const fetchTopics = async (subjectCode: string) => {
    console.log(`/admin/api/topic/${subjectCode}`);
    try {
      setLoadingTopics(true);
      const response = await fetch(`/admin/api/topic/${subjectCode}`);
      const data = await response.json();
      setTopics(data);
    } catch (error) {
      console.error("Error fetching topics:", error);
      setStatus({
        type: "error",
        message: "Failed to load topics for selected subject",
      });
    } finally {
      setLoadingTopics(false);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    try {
      const pastedText = e.clipboardData.getData("text");
      const json = JSON.parse(pastedText);
      setPreview({
        id: json.id,
        hasContent: !!json.content,
        contentLength: json.content?.length || 0,
        hasSubContent: json.subContent?.length || 0,
        keyTerms: json.keyTerms?.length || 0,
        calculations: json.calculations || []
      });
    } catch {
      // Not valid JSON, ignore preview
    }
  };

  const validateJSON = () => {
    try {
      const parsed = JSON.parse(jsonInput);

      if (!parsed.id) throw new Error('Missing "id" field');
      if (!parsed.content) throw new Error('Missing "content" field');

      setPreview({
        id: parsed.id,
        hasContent: true,
        contentLength: parsed.content.length,
        hasSubContent: parsed.subContent?.length || 0,
        keyTerms: parsed.keyTerms?.length || 0,
      });

      setStatus({ type: "info", message: "✅ JSON is valid!" });
      return true;
    } catch (error: any) {
      setStatus({
        type: "error",
        message: "❌ Invalid JSON",
        details: error.message,
      });
      setPreview(null);
      return false;
    }
  };

  const handleUpload = async () => {
    if (!jsonInput.trim()) {
      setStatus({ type: "error", message: "Please paste some JSON first" });
      return;
    }

    if (!topicId) {
      setStatus({ type: "error", message: "Please select a Topic" });
      return;
    }

    if (!validateJSON()) {
      return;
    }

    setUploading(true);
    setStatus({ type: "info", message: "Uploading..." });

    try {
      const response = await fetch("/admin/api/notes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          noteData: jsonInput,
          topicId: topicId,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        setStatus({
          type: "success",
          message: "✅ Note uploaded successfully!",
          details: `Note ID: ${result.data.id}`,
        });
        setJsonInput("");
        setPreview(null);
        setTopicId("");
      } else {
        setStatus({
          type: "error",
          message: `❌ Upload failed: ${result.error}`,
          details: result.details,
        });
      }
    } catch (error: any) {
      setStatus({
        type: "error",
        message: "❌ Network error",
        details: error.message,
      });
    } finally {
      setUploading(false);
    }
  };

  const clearInput = () => {
    setJsonInput("");
    setPreview(null);
    setStatus({ type: null, message: "" });
    setSelectedSubject("");
    setTopicId("");
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold mb-6">📝 Paste Note JSON</h2>

        {/* Subject Selection */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Subject <span className="text-red-500">*</span>
          </label>
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            disabled={loadingSubjects}
          >
            <option value="">-- Choose a subject --</option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.code}>
                {subject.name} ({subject.code})
              </option>
            ))}
          </select>
          {loadingSubjects && (
            <p className="text-xs text-gray-500 mt-1">Loading subjects...</p>
          )}
        </div>

        {/* Topic Selection */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Topic <span className="text-red-500">*</span>
          </label>
          <select
            value={topicId}
            onChange={(e) => setTopicId(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            disabled={!selectedSubject || loadingTopics}
          >
            <option value="">-- Choose a topic --</option>
            {topics.map((topic) => (
              <option key={topic.id} value={topic.id}>
                {topic.title} {topic.order ? `(Order: ${topic.order})` : ""}
              </option>
            ))}
          </select>
          {loadingTopics && (
            <p className="text-xs text-gray-500 mt-1">Loading topics...</p>
          )}
          {selectedSubject && topics.length === 0 && !loadingTopics && (
            <p className="text-xs text-amber-600 mt-1">
              No topics found for this subject
            </p>
          )}
        </div>

        {/* Selected Topic ID Display */}
        {topicId && (
          <div className="mb-4 p-3 bg-gray-50 rounded-md border border-gray-200">
            <label className="block text-xs font-medium text-gray-500 mb-1">
              Selected Topic ID (for reference):
            </label>
            <div className="flex items-center">
              <code className="text-sm bg-white px-2 py-1 rounded border border-gray-300 flex-1">
                {topicId}
              </code>
              <button
                onClick={() => navigator.clipboard.writeText(topicId)}
                className="ml-2 text-xs px-2 py-1 bg-gray-200 hover:bg-gray-300 rounded"
                title="Copy to clipboard"
              >
                📋
              </button>
            </div>
          </div>
        )}

        {/* JSON Input Area */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Paste your JSON here <span className="text-red-500">*</span>
          </label>
          <textarea
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            onPaste={handlePaste}
            placeholder="Paste your JSON content here..."
            rows={12}
            className="w-full px-3 py-2 border border-gray-300 rounded-md font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 mb-4">
          <button
            onClick={validateJSON}
            className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
          >
            🔍 Validate JSON
          </button>
          <button
            onClick={clearInput}
            className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors"
          >
            🗑️ Clear
          </button>
          <button
            onClick={handleUpload}
            disabled={!jsonInput || !topicId || uploading}
            className={`flex-1 py-2 px-4 rounded-md text-white font-medium transition-colors
              ${
                !jsonInput || !topicId || uploading
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
          >
            {uploading ? (
              <span className="flex items-center justify-center">
                <svg
                  className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Uploading...
              </span>
            ) : (
              "📤 Upload to Database"
            )}
          </button>
        </div>

        {/* Preview Section */}
        {preview && (
          <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h3 className="font-semibold text-blue-800 mb-2 flex items-center">
              <span>📋 Preview</span>
              <span className="ml-2 text-xs bg-blue-200 text-blue-800 px-2 py-1 rounded">
                Valid JSON
              </span>
            </h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-white p-2 rounded">
                <span className="font-medium">ID:</span> {preview.id}
              </div>
              <div className="bg-white p-2 rounded">
                <span className="font-medium">Content Length:</span>{" "}
                {preview.contentLength} chars
              </div>
              <div className="bg-white p-2 rounded">
                <span className="font-medium">Sub-content:</span>{" "}
                {preview.hasSubContent} items
              </div>
              <div className="bg-white p-2 rounded">
                <span className="font-medium">Key Terms:</span>{" "}
                {preview.keyTerms}
              </div>
            </div>
          </div>
        )}

        {/* Status Message */}
        {status.type && (
          <div
            className={`p-4 rounded-lg ${
              status.type === "success"
                ? "bg-green-100 text-green-700"
                : status.type === "error"
                  ? "bg-red-100 text-red-700"
                  : "bg-blue-100 text-blue-700"
            }`}
          >
            <p className="font-medium">{status.message}</p>
            {status.details && (
              <p className="text-sm mt-1 opacity-75">{status.details}</p>
            )}
          </div>
        )}

        {/* Quick Paste Button */}
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold mb-2">⚡ Quick Paste</h3>
          <p className="text-sm text-gray-600 mb-3">
            Click the button below to auto-fill with a sample JSON:
          </p>
          <button
            onClick={() => {
              setJsonInput(`{
  "id": "evolution-among-organisms-001",
  "content": "Evolution among organisms traces the development of life from simple prokaryotes to complex multicellular organisms. This topic covers the five major kingdoms: Monera, Protista, Fungi, Plantae, and Animalia, showing increasing complexity in structure and function.",
  "summary": "This note covers the evolutionary relationships among the five kingdoms: Monera, Protista, Fungi, Plantae, and Animalia, highlighting increasing structural complexity and adaptations.",
  "keyTerms": ["Evolution", "Monera", "Protista", "Fungi", "Plantae", "Animalia", "Prokaryotes", "Eukaryotes"],
  "examTips": "JAMB frequently tests the classification of organisms into kingdoms. Common questions include identifying which kingdom an organism belongs to.",
  "memoryTrick": "Kingdom Mnemonic: My Pretty Flower Plants Always Bloom",
  "html": "<div>HTML content here</div>",
  "topicId": "evolution-among-organisms",
  "subContent": []
}`);
              setPreview({
                id: "evolution-among-organisms-001",
                hasContent: true,
                contentLength: 320,
                hasSubContent: 0,
                keyTerms: 8,
              });
            }}
            className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
          >
            📋 Paste Sample JSON
          </button>
        </div>

        {/* Instructions */}
        <div className="mt-6 text-sm text-gray-600 border-t pt-4">
          <h4 className="font-semibold mb-2">📌 Instructions:</h4>
          <ol className="list-decimal list-inside space-y-1">
            <li>Select a Subject from the dropdown</li>
            <li>Select a Topic from the dropdown (loads automatically)</li>
            <li>Copy your entire JSON content and paste it in the textarea</li>
            <li>Click "Validate JSON" to check if it's formatted correctly</li>
            <li>Review the preview to ensure data looks correct</li>
            <li>Click "Upload to Database" to save</li>
          </ol>
          <p className="mt-2 text-yellow-600">
            ⚠️ Note: The note ID must be unique. If it already exists, upload
            will fail.
          </p>
        </div>
      </div>
    </div>
  );
}
