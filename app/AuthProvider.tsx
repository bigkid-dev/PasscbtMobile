// components/AuthProvider.jsx
import { useEffect } from "react";
import { useAuthCheck } from "@/hookes/useAuth";
import useStore from "../store/useStore";


export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data: authData, isLoading, error } = useAuthCheck();
  const { authenticated, userId } = useStore();

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div className="auth-loading">
        <div className="spinner">Loading...</div>
      </div>
    );
  }

  // Handle auth error
  if (error) {
    return (
      <div className="auth-error">
        <p>Authentication check failed. Please try again.</p>
        <button onClick={() => window.location.reload()}>Reload Page</button>
      </div>
    );
  }

  // Render children (authenticated or not)
  return children;
}
