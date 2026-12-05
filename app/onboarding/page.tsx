"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { json } from "stream/consumers";
import { Loader } from "@/components/Loader";
import { useAlert } from "@/components/ui/AlertProvider";
import { fetchUserSubjects, fetchUserPlan } from "@/lib/requests";

type Department = "Science" | "Art" | "Commerce";

interface Subject {
  id: string;
  name: string;
  code: string;
}

interface OnboardingProps {}

const Onboarding: React.FC<OnboardingProps> = () => {
  const [step, setStep] = useState<number>(1);
  const [department, setDepartment] = useState<Department | "">("");
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [filteredSubjects, setFilteredSubjects] = useState<Subject[]>([]);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [hasEnglish, setEnglish] = useState(false);
  const [hasOnboarded, sethasOnboarded] = useState(false);
  const [unlimited, setUnlimited] = useState(false);

  // Adjusted selection limits
  const MIN_SUBJECTS = 4; // English + at least 3 more (total 3)
  const MAX_SUBJECTS_NORMAL = 4; // Normal users: English + 3 others (total 4)
  const MAX_SUBJECTS_UNLIMITED = 9; // Unlimited users: English + up to 11 others (total 12)
  
  const maxSubjects = unlimited ? MAX_SUBJECTS_UNLIMITED : MAX_SUBJECTS_NORMAL;
  const isSelectionValid = selectedSubjects.length >= MIN_SUBJECTS && selectedSubjects.length <= maxSubjects;
  const canSelectMore = selectedSubjects.length < maxSubjects;
  const canRemove = selectedSubjects.length > MIN_SUBJECTS;

  const { error } = useAlert();

  const router = useRouter();
  
  // Fetch subjects from API
  useEffect(() => {
    const fetchSubjects = async () => {
      const userPlan = await fetchUserPlan();
      if (userPlan === "utme-waec") {
        setUnlimited(true);
      }
      const userSubject = await fetchUserSubjects();
      if (Array.isArray(userSubject) && userSubject.length > 1) {
        sethasOnboarded(true);
        return;
      }
      try {
        setLoading(true);
        const response = await fetch("/admin/api/subjects");
        if (!response.ok) {
          throw new Error("Failed to fetch subjects");
        }
        const data: Subject[] = await response.json();
        if (!hasEnglish) {
          setEnglish(true);
          const engData = data.filter((item) => item.code === "ENG");
          if (engData.length > 0) {
            handleSubjectSelection(engData[0].id, engData[0].name);
          }
        }

        console.log(data);
        setSubjects(data);
        setFilteredSubjects(data);
      } catch (error) {
        console.error("Error fetching subjects:", error);

        const fallbackSubjects: Subject[] = [
          { id: "1", name: "Physics", code: "PHY" },
          { id: "2", name: "Chemistry", code: "CHE" },
          { id: "3", name: "Biology", code: "BIO" },
          { id: "4", name: "Mathematics", code: "MAT" },
          { id: "5", name: "English", code: "ENG" },
          { id: "6", name: "Literature", code: "LIT" },
          { id: "7", name: "History", code: "HIS" },
          { id: "8", name: "Geography", code: "GEO" },
          { id: "9", name: "Accounting", code: "ACC" },
          { id: "10", name: "Economics", code: "ECO" },
          { id: "11", name: "Business Studies", code: "BUS" },
          { id: "12", name: "Computer Science", code: "COM" },
          { id: "13", name: "Government", code: "GOV" },
          { id: "14", name: "Civic Education", code: "CIV" },
          { id: "15", name: "Further Mathematics", code: "FUR" },
        ];
        setSubjects(fallbackSubjects);
        setFilteredSubjects(fallbackSubjects);
        
        // Auto-select English from fallback subjects
        if (!hasEnglish) {
          setEnglish(true);
          const engData = fallbackSubjects.filter((item) => item.code === "ENG");
          if (engData.length > 0) {
            handleSubjectSelection(engData[0].id, engData[0].name);
          }
        }
      } finally {
        setLoading(false);
      }
    };

    fetchSubjects();
  }, []);

  // Filter subjects based on search query
  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredSubjects(subjects);
    } else {
      const filtered = subjects.filter(
        (subject) =>
          subject.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          subject.code.toLowerCase().includes(searchQuery.toLowerCase()),
      );
      setFilteredSubjects(filtered);
    }
  }, [searchQuery, subjects]);

  // Handle subject checkbox selection
  const handleSubjectSelection = (subjectId: string, subjectName: string) => {
    if (selectedSubjects.includes(subjectId)) {
      // Removing subject
      if (canRemove || subjectId !== getEnglishId()) {
        setSelectedSubjects((prev) => prev.filter((id) => id !== subjectId));
      }
    } else {
      // Adding subject
      if (canSelectMore) {
        setSelectedSubjects((prev) => [...prev, subjectId]);
      }
    }
  };

  const removeSubject = (code: string) => {
    if (canRemove || code !== getEnglishId()) {
      const filtered = selectedSubjects.filter((val) => val !== code);
      setSelectedSubjects(filtered);
    }
  };

  const getEnglishId = () => {
    const englishSubject = subjects.find((s) => s.code === "ENG");
    return englishSubject?.id || "";
  };

  // Handle next and previous button click
  const handleNext = () => setStep(step + 1);

  const handleNextTwo = () => {
    const isEng = selectedSubjects.includes(getEnglishId());
    console.log("isEng", isEng);
    if (isEng) {
      setStep(step + 1);
      return;
    }
    alert("English Language must be Selected");
  };
  
  const handlePrevious = () => setStep(step - 1);

  // Handle department selection
  const handleDepartmentSelection = (dept: Department) => {
    setDepartment(dept);
  };

  // Calculate progress based on steps
  const progress = (step / 3) * 100;

  // Get selected subjects names for display
  const getSelectedSubjectsNames = () => {
    return selectedSubjects.map((subjectId) => {
      const subject = subjects.find((s) => s.id === subjectId);
      return subject ? subject.name : "Unknown Subject";
    });
  };

  const addSubjects = async () => {
    try {
      setLoading(true);
      for (let i = 0; i < selectedSubjects.length; i++) {
        const res = await fetch("/api/users/add-subjects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: selectedSubjects[i],
          }),
        });
        if (!res.ok) {
          error("Your Session has expired you need to login");
          return;
        }
        const data = await res.json();
        console.log(data);
      }
      setStep(step + 1);
    } catch (error) {
      console.error("Error adding subjects:", error);
      alert("Failed to add subjects. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-[#010002] to-[#007F73]">
      <div className="w-full max-w-md glass-effect p-6 space-y-6">
        {/* Title */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-semibold text-white"></h2>
          <p className="text-sm text-white">
            {hasOnboarded
              ? "User has been onboarded already"
              : unlimited 
                ? "UTME/WAEC Plan: You can select up to 12 subjects" 
                : "Let's get started by selecting your exam details."}
          </p>
        </div>

        {/* Progress Slider */}
        {!hasOnboarded && (
          <div className="w-full h-2 bg-gray-300 rounded-full mt-4">
            <div
              className="h-full bg-[#007F73] rounded-full"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        )}
        {!hasOnboarded && (
          <>
            {/* Step 1: Select Subjects */}
            {step === 1 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">
                  Select Your {unlimited ? "UTME/WAEC" : "JAMB"} Exam Subjects
                </h3>
                
                {/* Selection Info */}
                <div className="bg-white/10 rounded-lg p-3">
                  <p className="text-white text-sm">
                    {unlimited ? (
                      <>
                        <span className="font-semibold">UTME/WAEC Plan:</span> You can select up to {MAX_SUBJECTS_UNLIMITED} subjects total.
                        <br />
                        <span className="text-xs text-white/70">English is required and counts toward your total.</span>
                      </>
                    ) : (
                      <>
                        <span className="font-semibold">JAMB Plan:</span> Select up to {MAX_SUBJECTS_NORMAL} subjects (including English).
                        <br />
                        <span className="text-xs text-white/70">English is required and counts toward your total.</span>
                      </>
                    )}
                  </p>
                </div>

                {/* Search Input */}
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search subjects by name or code..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-[#007F73]"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/70 hover:text-white"
                    >
                      ✕
                    </button>
                  )}
                </div>

                {/* Subjects List with Scroll */}
                <div className="max-h-64 overflow-y-auto border border-white/20 rounded-lg p-2">
                  {loading ? (
                    <div className="text-center py-4 text-white">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto"></div>
                      <p className="mt-2">Loading subjects...</p>
                    </div>
                  ) : filteredSubjects.length === 0 ? (
                    <div className="text-center py-4 text-white/70">
                      No subjects found matching your search.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {filteredSubjects.map((subject) => {
                        const isSelected = selectedSubjects.includes(subject.id);
                        const isEnglish = subject.code === "ENG";
                        const canSelect = canSelectMore || isSelected;
                        const canDeselect = canRemove || !isEnglish;

                        return (
                          <label
                            key={subject.id}
                            className={`flex items-center justify-between p-3 hover:bg-white/5 rounded-lg transition-colors cursor-pointer ${
                              isEnglish ? "bg-white/5" : ""
                            }`}
                          >
                            <div className="flex items-center">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                disabled={(!canSelect && !isSelected) || (isEnglish && !canDeselect)}
                                onChange={() => {
                                  if (isSelected) {
                                    if (canDeselect) {
                                      removeSubject(subject.id);
                                    }
                                  } else {
                                    if (canSelect) {
                                      handleSubjectSelection(subject.id, subject.name);
                                    }
                                  }
                                }}
                                className="mr-3 h-5 w-5 rounded border-white/20 bg-white/10 text-[#007F73] focus:ring-[#007F73] disabled:opacity-50"
                              />
                              <div>
                                <span className="text-white">
                                  {subject.name}
                                  {isEnglish && (
                                    <span className="ml-2 text-xs text-[#007F73]">(Required)</span>
                                  )}
                                </span>
                                <span className="ml-2 text-sm text-white/50">
                                  ({subject.code})
                                </span>
                              </div>
                            </div>
                            {isEnglish && (
                              <span className="text-xs text-white/50">Required</span>
                            )}
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Selected Count */}
                <div className="text-white text-sm">
                  Selected: {selectedSubjects.length} / {maxSubjects} subjects
                  {selectedSubjects.includes(getEnglishId()) && (
                    <span className="ml-2 text-green-400">✓ English included</span>
                  )}
                </div>

                {/* Warning for exceeding limit */}
                {selectedSubjects.length > maxSubjects && (
                  <div className="text-yellow-400 text-sm">
                    ⚠️ You've exceeded the limit of {maxSubjects} subjects. Please remove {selectedSubjects.length - maxSubjects} subject(s).
                  </div>
                )}

                <button
                  disabled={!isSelectionValid}
                  onClick={handleNextTwo}
                  className="w-full px-6 py-3 bg-[#007F73] text-white rounded-md hover:bg-[#006D62] disabled:bg-[#007F73]/30 disabled:cursor-not-allowed transition-colors"
                >
                  {!isSelectionValid 
                    ? `Select between ${MIN_SUBJECTS} and ${maxSubjects} subjects (${selectedSubjects.length}/${maxSubjects})`
                    : `Next (${selectedSubjects.length} selected)`}
                </button>
              </div>
            )}

            {/* Step 2: Select Department */}
            {step === 2 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">
                  Which department do you belong to?
                </h3>

                {/* Show selected subjects */}
                <div className="mb-4">
                  <p className="text-white text-sm mb-2">
                    Your selected subjects ({selectedSubjects.length}):
                  </p>
                  <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                    {getSelectedSubjectsNames().map((subject, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-white/10 text-white text-sm rounded-full"
                      >
                        {subject}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Department Selection */}
                <div className="space-y-3">
                  <button
                    onClick={() => handleDepartmentSelection("Science")}
                    className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                      department === "Science"
                        ? "border-[#007F73] bg-[#007F73]/20"
                        : "border-white/20 hover:border-white/40"
                    }`}
                  >
                    <div className="flex items-center">
                      <div
                        className={`h-5 w-5 rounded-full border-2 mr-3 flex items-center justify-center ${
                          department === "Science"
                            ? "border-[#007F73] bg-[#007F73]"
                            : "border-white/40"
                        }`}
                      >
                        {department === "Science" && (
                          <div className="h-2 w-2 rounded-full bg-white"></div>
                        )}
                      </div>
                      <span className="text-white text-lg">Science</span>
                    </div>
                  </button>

                  <button
                    onClick={() => handleDepartmentSelection("Art")}
                    className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                      department === "Art"
                        ? "border-[#007F73] bg-[#007F73]/20"
                        : "border-white/20 hover:border-white/40"
                    }`}
                  >
                    <div className="flex items-center">
                      <div
                        className={`h-5 w-5 rounded-full border-2 mr-3 flex items-center justify-center ${
                          department === "Art"
                            ? "border-[#007F73] bg-[#007F73]"
                            : "border-white/40"
                        }`}
                      >
                        {department === "Art" && (
                          <div className="h-2 w-2 rounded-full bg-white"></div>
                        )}
                      </div>
                      <span className="text-white text-lg">Art</span>
                    </div>
                  </button>

                  <button
                    onClick={() => handleDepartmentSelection("Commerce")}
                    className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                      department === "Commerce"
                        ? "border-[#007F73] bg-[#007F73]/20"
                        : "border-white/20 hover:border-white/40"
                    }`}
                  >
                    <div className="flex items-center">
                      <div
                        className={`h-5 w-5 rounded-full border-2 mr-3 flex items-center justify-center ${
                          department === "Commerce"
                            ? "border-[#007F73] bg-[#007F73]"
                            : "border-white/40"
                        }`}
                      >
                        {department === "Commerce" && (
                          <div className="h-2 w-2 rounded-full bg-white"></div>
                        )}
                      </div>
                      <span className="text-white text-lg">Commerce</span>
                    </div>
                  </button>
                </div>

                <div className="flex justify-between pt-4">
                  <button
                    onClick={handlePrevious}
                    className="px-6 py-3 bg-white/10 text-white rounded-md hover:bg-white/20 transition-colors"
                  >
                    Previous
                  </button>
                  <button
                    disabled={!department}
                    onClick={addSubjects}
                    className="px-6 py-3 bg-[#007F73] text-white rounded-md hover:bg-[#006D62] disabled:bg-[#007F73]/30 disabled:cursor-not-allowed transition-colors"
                  >
                    {loading ? (
                      <span>
                        <Loader color="#fff" />
                      </span>
                    ) : (
                      "Next"
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Final Step: Confirmation */}
            {step === 3 && (
              <div className="text-center space-y-6">
                <h3 className="text-2xl font-semibold text-white">
                  You're All Set!
                </h3>

                <div className="bg-white/10 rounded-lg p-4">
                  <p className="text-white text-sm mb-2">Department:</p>
                  <p className="text-xl text-white font-medium">{department}</p>

                  <div className="mt-4">
                    <p className="text-white text-sm mb-2">
                      Selected Subjects ({selectedSubjects.length}):
                    </p>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {getSelectedSubjectsNames().map((subject, index) => (
                        <div
                          key={index}
                          className="p-2 bg-white/5 text-white rounded"
                        >
                          {subject}
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {unlimited && (
                    <div className="mt-4 p-2 bg-green-500/20 rounded">
                      <p className="text-green-300 text-sm">
                        ✨ UTME/WAEC Plan Active: You have access to all {selectedSubjects.length} subjects
                      </p>
                    </div>
                  )}
                </div>

                <p className="text-sm text-white/70">
                  Your exam details have been saved. You can now start practicing!
                </p>

                <div className="flex justify-between">
                  <button
                    onClick={handlePrevious}
                    className="px-6 py-3 bg-white/10 text-white rounded-md hover:bg-white/20 transition-colors"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => router.push("/dashboard")}
                    className="px-6 py-3 bg-[#007F73] text-white rounded-md hover:bg-[#006D62] transition-colors"
                  >
                    Go to Dashboard
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Onboarding;