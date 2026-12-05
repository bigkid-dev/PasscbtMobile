// hooks/useLearningData.js
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import useStore from "@/store/useStore";
import { fetchWithAutoRefresh } from "@/lib/refreshClient";

// ==================== AUTH HOOK ====================
export const useAuthCheck = () => {
  const setUserId = useStore((state) => state.setUserId);

  return useQuery({
    queryKey: ["auth"],
    queryFn: async () => {
      const res = await fetchWithAutoRefresh("/api/witty-auth/check", {
        credentials: "include",
      });
      const data = await res.json();
      if (data.userId) {
        setUserId(data.userId);
      }
      return data;
    },
    staleTime: Infinity,
  });
};

// ==================== USER PROGRESS HOOK ====================
export const useUserProgress = () => {
  const userId = useStore((state) => state.userId);

  return useQuery({
    queryKey: ["progress", userId],
    queryFn: async () => {
      const response = await fetch(`/api/progress/${userId}`);
      if (!response.ok) {
        throw new Error("Failed to fetch progress");
      }
      const data = await response.json();
      return data;
    },
    enabled: !!userId,
  });
};

// ==================== TOPICS COMPLETION HOOK ====================
export const useTopicsCompletion = () => {
  const userId = useStore((state) => state.userId);

  return useQuery({
    queryKey: ["topicsCompletion", userId],
    queryFn: async () => {
      const response = await fetch(`/api/topics/completion/${userId}`);
      if (!response.ok) {
        throw new Error("Failed to fetch topics completion");
      }
      const data = await response.json();
      return data;
    },
    enabled: !!userId,
  });
};

// ==================== LEADERBOARD HOOK ====================
export const useLeaderboard = () => {
  return useQuery({
    queryKey: ["leaderboard"],
    queryFn: async () => {
      const response = await fetch("/api/leaders");
      if (!response.ok) {
        throw new Error("Failed to fetch leaderboard");
      }
      const data = await response.json();
      return data;
    },
  });
};

// ==================== STUDY PLANS HOOK ====================
export const useStudyPlans = () => {
  const userId = useStore((state) => state.userId);

  return useQuery({
    queryKey: ["studyPlans", userId],
    queryFn: async () => {
      const response = await fetch(`/api/study-plans/get/${userId}`);
      if (!response.ok) {
        throw new Error("Failed to fetch study plans");
      }
      const data = await response.json();
      console.log(data, "data=======");
      return data;
    },
    enabled: !!userId,
  });
};

// ==================== GENERATE STUDY PLAN MUTATION ====================
export const useGenerateStudyPlan = () => {
  const queryClient = useQueryClient();
  const userId = useStore((state) => state.userId);
  // Define a Subject type for better type safety
  type Subject = { code: string; [key: string]: any };
  const subjects = useStore((state) => state.subjects) as Subject[];

  return useMutation({
    mutationFn: async (config) => {
      if (subjects.length > 1) {
        const subjectArr = subjects.map((subject: Subject) => subject.code);
        const res = await fetch(`/api/study-plans/generate/${userId}`, {
          method: "POST",
          credentials: "include",
          body: JSON.stringify({
            code: subjectArr,
            config,
          }),
          headers: { "Content-Type": "application/json" },
        });

        if (!res.ok) {
          throw new Error("Failed to generate study plan");
        }

        return res.json();
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["studyPlans", userId] });
    },
  });
};
