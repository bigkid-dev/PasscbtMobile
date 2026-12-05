// hooks/useStudyPlans.js
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import useStore from '@/store/useStore';

// Fetch study plans
export const useStudyPlans = () => {
  const userId = useStore((state) => state.userId);
  
  return useQuery({
    queryKey: ['studyPlans', userId],
    queryFn: async () => {
      const response = await fetch(`/api/study-plans/get/${userId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch study plans');
      }
      const data = await response.json();
      console.log(data, "data=======");
      return data;
    },
    enabled: !!userId,
  });
};

// Generate study plan mutation
export const useGenerateStudyPlan = () => {
  const queryClient = useQueryClient();
  const userId = useStore((state) => state.userId);
  const subjects = useStore((state) => state.subjects);
  
  return useMutation({
    mutationFn: async (config) => {
      if (subjects.length > 1) {
        const subjectArr = subjects.map((subject: { code: string }) => subject.code);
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
          throw new Error('Failed to generate study plan');
        }
        
        return res.json();
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studyPlans', userId] });
    },
  });
};