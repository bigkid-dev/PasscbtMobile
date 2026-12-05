"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { Alert } from "@/components/Alert";
import type { AlertType } from "@/components/Alert";

type AlertOptions = {
  type: AlertType;
  message: string;
  duration?: number;
};

type AlertItem = AlertOptions & { id: number };

type AlertContextValue = {
  show: (options: AlertOptions) => void;
  success: (message: string, duration?: number) => void;
  error: (message: string, duration?: number) => void;
  warning: (message: string, duration?: number) => void;
  info: (message: string, duration?: number) => void;
  close: (id: number) => void;
};

const AlertContext = createContext<AlertContextValue | null>(null);

export function AlertProvider({ children }: { children: React.ReactNode }) {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const idRef = useRef(1);

  const close = useCallback((id: number) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const show = useCallback((options: AlertOptions) => {
    const id = idRef.current++;
    const newAlert: AlertItem = { ...options, id };

    setAlerts((prev) => [...prev, newAlert]);

    if (options.duration) {
      window.setTimeout(() => {
        setAlerts((prev) => prev.filter((a) => a.id !== id));
      }, options.duration);
    }
  }, []);

  const success = useCallback((message: string, duration?: number) => {
    show({ type: "success", message, duration });
  }, [show]);

  const error = useCallback((message: string, duration?: number) => {
    show({ type: "error", message, duration });
  }, [show]);

  const warning = useCallback((message: string, duration?: number) => {
    show({ type: "warning", message, duration });
  }, [show]);

  const info = useCallback((message: string, duration?: number) => {
    show({ type: "info", message, duration });
  }, [show]);

  const value = useMemo(
    () => ({ show, success, error, warning, info, close }),
    [show, success, error, warning, info, close],
  );

  return (
    <AlertContext.Provider value={value}>
      {children}

      {/* Container lives here globally */}
      <div className="fixed top-4 right-4 z-50 space-y-2">
        {alerts.map((a) => (
          <Alert
            key={a.id}
            id={a.id}
            type={a.type}
            message={a.message}
            duration={a.duration}
            onClose={close}
          />
        ))}
      </div>
    </AlertContext.Provider>
  );
}

export function useAlert() {
  const ctx = useContext(AlertContext);
  if (!ctx) throw new Error("useAlert must be used within <AlertProvider />");
  return ctx;
}
