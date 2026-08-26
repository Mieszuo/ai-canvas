import React from 'react';
import { BoardCardSkeleton, TemplateCardSkeleton } from '@/components/ui/Skeleton';

export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col select-none">
      {/* Top Navbar Skeleton */}
      <header className="h-14 border-b border-slate-200 bg-white/95 px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-blue-100 animate-pulse" />
          <div className="h-4 bg-slate-200 rounded-md w-28 animate-pulse" />
        </div>
        <div className="flex items-center gap-3">
          <div className="h-8 bg-slate-100 rounded-lg w-24 animate-pulse" />
          <div className="h-8 bg-blue-100 rounded-lg w-28 animate-pulse" />
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-6xl w-full mx-auto p-6 md:p-8 space-y-8 flex-1">
        {/* Template Carousel Skeleton */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="h-4 bg-slate-200 rounded-md w-48 animate-pulse" />
            <div className="h-4 bg-slate-100 rounded-md w-20 animate-pulse" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <TemplateCardSkeleton />
            <TemplateCardSkeleton />
            <TemplateCardSkeleton />
            <TemplateCardSkeleton />
          </div>
        </div>

        {/* Project Grid Skeleton */}
        <div className="space-y-4 pt-4">
          <div className="flex items-center justify-between">
            <div className="h-4 bg-slate-200 rounded-md w-40 animate-pulse" />
            <div className="h-6 bg-slate-100 rounded-lg w-48 animate-pulse" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <BoardCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
