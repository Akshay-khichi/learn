"use client";

// components/dashboard/DashboardHeader.tsx
import { Search, Bell } from "lucide-react";
import { useUser } from "@clerk/nextjs";

export function DashboardHeader() {
  const { user } = useUser();

  return (
    <header
      className="h-[60px] flex items-center justify-between px-6 border-b border-white/5 flex-shrink-0"
      style={{ background: "#0a0a14" }}
    >
      {/* Search */}
      <div className="flex items-center gap-2 glass-card border border-white/7 rounded-lg px-3 py-2 w-64">
        <Search size={14} className="text-muted flex-shrink-0" />
        <input
          type="text"
          placeholder="Search documents..."
          className="bg-transparent text-sm text-secondary placeholder-muted outline-none w-full"
        />
      </div>

      {/* Right side */}
      <div className="flex items-center gap-4">
        <button className="relative w-8 h-8 rounded-lg glass-card border border-white/7 flex items-center justify-center hover:border-white/12 transition-all">
          <Bell size={14} className="text-secondary" />
          <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-violet-400" />
        </button>

        <div className="text-sm text-secondary">
          {user?.firstName
            ? `Good evening, ${user.firstName}`
            : "Dashboard"}
        </div>
      </div>
    </header>
  );
}
