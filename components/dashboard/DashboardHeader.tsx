"use client";

import { FiChevronRight } from "react-icons/fi";

interface DashboardHeaderProps {
  title: string;
  subtitle?: string;
  actionButton?: React.ReactNode;
}

export default function DashboardHeader({
  title,
  subtitle,
  actionButton,
}: DashboardHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <div className="flex items-center text-sm opacity-70 mb-2">
          <span>Dashboard</span>
          <FiChevronRight className="mx-2" />
          <span>{title}</span>
        </div>
        <h1 className="text-3xl font-bold">{title}</h1>
        {subtitle && <p className="mt-2 opacity-70">{subtitle}</p>}
      </div>
      {actionButton && actionButton}
    </div>
  );
}
