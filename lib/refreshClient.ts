// lib/auth/refreshClient.ts

export async function refreshTokens() {
  try {
    const response = await fetch("/api/auth/getToken", {
      method: "POST",
      credentials: "include",
    });
    console.log(window.location.href, "href");

    if (response.ok) {
      return true;
    }

    if (
      response.status === 401 &&
      !window.location.href.endsWith("/login-student")
    ) {
      window.location.href = "/login-student";
    }

    return false;
  } catch {
    return false;
  }
}

export async function fetchWithAutoRefresh(
  url: string,
  options: RequestInit = {},
) {
  const response = await fetch(url, {
    ...options,
    credentials: "include",
  });

  if (response.status === 401) {
    const refreshed = await refreshTokens();
    if (refreshed) {
      return fetch(url, {
        ...options,
        credentials: "include",
      });
    }
  }

  return response;
}
