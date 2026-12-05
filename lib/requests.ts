import { fetchWithAutoRefresh } from "./refreshClient";

export const getUserId = async (): Promise<string> => {
  const res = await fetchWithAutoRefresh("/api/witty-auth/check", {
    credentials: "include",
  });

  if (res.ok) {
    const data = await res.json();
    return data.userId;
  }

  throw new Error("Not authenticated");
};

export const fetchUserSubjects = async () => {
  try {
    const userId = await getUserId();
    const response = await fetch(`/api/users/info/${userId}`);

    if (response.ok) {
      const data = await response.json();
      console.log("data===================================", data);
      return data;
    }
  } catch (error) {
    console.error("Error fetching user subjects:", error);
    return null;
  }
};

export const fetchUserPlan = async () => {
  try {
    const userId = await getUserId();
    const response = await fetch(`/api/users/info/${userId}/plantype`);
    console.log("planType", response);
    if (response.ok) {
      const data = await response.json();
      console.log("planType", data);
      return data.plan;
    }
  } catch (error) {
    console.error("Error fetching user subjects:", error);
    return null;
  }
};
