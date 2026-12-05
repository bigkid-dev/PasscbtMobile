import { useEffect, useState } from "react";

export function useVisibilityChange() {
  const [isVisible, setIsVisible] = useState(true);
  // default to true for SSR safety

  useEffect(() => {
    if (typeof document === "undefined") return;

    const handleVisibilityChange = () => {
      setIsVisible(!document.hidden);
    };

    // Set initial value safely on client
    setIsVisible(!document.hidden);

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return isVisible;
}
