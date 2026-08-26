'use client';

import React from 'react';

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '', ...props }) => {
  return (
    <div
      className={`bg-slate-200/80 rounded-lg animate-pulse ${className}`}
      {...props}
    />
  );
};

export const ShimmerSkeleton: React.FC<SkeletonProps> = ({ className = '', ...props }) => {
  return (
    <div
      className={`bg-gradient-to-r from-slate-200/90 via-slate-100/95 to-slate-200/90 bg-[length:200%_100%] animate-beam-shimmer rounded-lg ${className}`}
      {...props}
    />
  );
};

/**
 * Realistic Skeleton Card for Dashboard Project Grid
 */
export const BoardCardSkeleton: React.FC = () => {
  return (
    <div className="bg-white rounded-xl border border-slate-200/70 p-3.5 space-y-3 shadow-2xs">
      {/* Thumbnail Area */}
      <div className="w-full h-28 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200/80 bg-[length:200%_100%] animate-beam-shimmer flex items-center justify-center">
        <div className="w-8 h-8 rounded-full bg-white/40" />
      </div>

      {/* Title & Date */}
      <div className="space-y-1.5 pt-1">
        <div className="h-3.5 bg-slate-200 rounded-md w-3/4 animate-pulse" />
        <div className="h-2.5 bg-slate-100 rounded-md w-1/3 animate-pulse" />
      </div>

      {/* Footer with Category Chip */}
      <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
        <div className="h-4 bg-slate-100 rounded-md w-16 animate-pulse" />
        <div className="w-4 h-4 bg-slate-100 rounded-md animate-pulse" />
      </div>
    </div>
  );
};

/**
 * Realistic Skeleton Card for Template Carousel
 */
export const TemplateCardSkeleton: React.FC = () => {
  return (
    <div className="p-4 bg-white rounded-xl border border-slate-200/70 space-y-3 shadow-2xs">
      <div className="flex items-center justify-between">
        <div className="h-4 bg-blue-100/60 rounded-md w-20 animate-pulse" />
        <div className="h-3 bg-slate-100 rounded w-10 animate-pulse" />
      </div>
      <div className="space-y-1.5 py-1">
        <div className="h-3.5 bg-slate-200 rounded-md w-4/5 animate-pulse" />
        <div className="h-2.5 bg-slate-100 rounded-md w-full animate-pulse" />
      </div>
      <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
        <div className="h-3 bg-slate-200 rounded w-24 animate-pulse" />
        <div className="w-6 h-6 rounded-lg bg-slate-100 animate-pulse" />
      </div>
    </div>
  );
};

/**
 * Full Page Canvas Loading Skeleton
 */
export const CanvasLoadingSkeleton: React.FC = () => {
  return (
    <div className="flex flex-col w-full h-screen bg-slate-50 relative overflow-hidden select-none">
      {/* TopBar Skeleton */}
      <header className="h-14 border-b border-slate-200 bg-white/95 px-4 flex items-center justify-between z-30">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-slate-100 animate-pulse" />
          <div className="h-4 bg-slate-200 rounded-md w-36 animate-pulse" />
        </div>
        <div className="hidden md:flex items-center">
          <div className="h-7 bg-slate-100 rounded-full w-64 animate-pulse" />
        </div>
        <div className="flex items-center gap-2">
          <div className="h-7 bg-slate-100 rounded-full w-28 animate-pulse" />
          <div className="h-7 bg-blue-100 rounded-lg w-24 animate-pulse" />
        </div>
      </header>

      {/* Main Canvas Workspace Skeleton */}
      <div className="flex-1 relative w-full h-full bg-slate-50 flex items-center justify-center">
        {/* Dynamic Island Floating Skeleton */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20">
          <div className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-slate-900/90 border border-slate-700/60 shadow-2xl">
            <div className="w-3.5 h-3.5 rounded-full bg-blue-400 animate-ping" />
            <span className="text-xs text-slate-300 font-medium">Inicjalizacja inteligentnej tablicy...</span>
          </div>
        </div>

        {/* Board Background Subtle Grid Grid */}
        <div className="flex flex-col items-center gap-3 text-slate-400">
          <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center shadow-sm animate-bounce">
            <div className="w-6 h-6 rounded-lg bg-blue-600/20" />
          </div>
          <p className="text-xs font-semibold text-slate-500">Przygotowywanie przestrzeni roboczej i modeli AI...</p>
        </div>
      </div>
    </div>
  );
};
