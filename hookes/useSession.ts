// hooks/useSessions.js
import { useQuery } from '@tanstack/react-query';
import useStore from '../store/useStore';

export const useSessions = () => {
  const userId = useStore((state) => state.userId); // Get userId from store
  const setSessions = useStore((state) => state.setSessions);
  
  return useQuery({
    queryKey: ['sessions', userId],
    queryFn: async () => {
      const response = await fetch(`/api/sessions/${userId}`);
      const data = await response.json();
      console.log("sessions", data);
      setSessions(data.sessions);
      return data;
    },
    enabled: !!userId, // Only fetch if userId exists
  });
};