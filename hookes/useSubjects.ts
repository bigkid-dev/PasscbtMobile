// hooks/useSubjects.js
import { useQuery } from '@tanstack/react-query';
import useStore from '../store/useStore';

export const useSubjects = () => {
  const userId = useStore((state) => state.userId); // Get userId from store
  const setSubjects = useStore((state) => state.setSubjects);
  
  return useQuery({
    queryKey: ['subjects', userId],
    queryFn: async () => {
      const response = await fetch(`/api/users/info/${userId}`);
      const data = await response.json();
      console.log("data-info", data);
      setSubjects(data);
      return data;
    },
    enabled: !!userId, // Only fetch if userId exists
  });
};