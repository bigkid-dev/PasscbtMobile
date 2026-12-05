// hooks/useDashboard.ts
import { useEffect, useState } from "react";

interface SubjectSummary {
  name: string;
  completionPercentage: number;
  totalTopics: number;
  completedTopics: number;
}

interface RecentActivity {
  title: string;
  timeAgo: string;
  score?: number;
  subject: string;
  lastViewed: string;
}

interface DashboardData {
  subjects: SubjectSummary[];
  recentActivity: RecentActivity[];
}

export function useSubjectData(userId: string) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/metrics/courses?userId=${userId}`);

        if (!response.ok) {
          throw new Error("Failed to fetch dashboard data");
        }

        const dashboardData = await response.json();
        setData(dashboardData);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchDashboard();
    }
  }, [userId]);

  return { data, loading, error };
}
