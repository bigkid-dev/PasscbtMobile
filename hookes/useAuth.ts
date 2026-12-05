// hooks/useAuth.js
import { useQuery } from '@tanstack/react-query';
import useStore from '../store/useStore';

const fetchWithAutoRefresh = (url: string, options = {}) => {
  return fetch(url, {
    ...options,
    credentials: "include",
  }).then(res => res.json());
};

export const useAuthCheck = () => {
  const setUserId = useStore((state) => state.setUserId);
  
  return useQuery({
    queryKey: ['auth'],
    queryFn: async () => {
      const data = await fetchWithAutoRefresh("/api/witty-auth/check");
      console.log('auth check response:', data);
      
      // Just store the userId
      if (data.authenticated) {
        setUserId(data.userId);
      }
      
      return data;
    },
  });
};