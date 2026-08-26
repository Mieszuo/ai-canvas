'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Folder, Clock, Trash2, Edit2, Check, X, ChevronLeft, ChevronRight, Filter } from 'lucide-react';

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  updatedAt: string;
  thumbnailUrl?: string;
}

export interface ProjectGridProps {
  projects: ProjectItem[];
  isMounted?: boolean;
  onDeleteProject: (id: string) => void;
  onRenameProject?: (id: string, newTitle: string) => void;
  onNewProject: () => void;
}

const PAGE_SIZE = 12;

const getCategoryColor = (cat: string) => {
  switch (cat) {
    case 'Algebra':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'Analiza':
    case 'Analiza matematyczna':
      return 'bg-purple-50 text-purple-700 border-purple-200';
    case 'Geometria':
    case 'Trygonometria':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'Fizyka':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'Chemia':
      return 'bg-cyan-50 text-cyan-700 border-cyan-200';
    case 'Informatyka':
      return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    case 'Arytmetyka':
      return 'bg-teal-50 text-teal-700 border-teal-200';
    case 'Statystyka':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
};

export const ProjectGrid: React.FC<ProjectGridProps> = ({
  projects,
  isMounted = true,
  onDeleteProject,
  onRenameProject,
  onNewProject,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Wszystkie');
  const [currentPage, setCurrentPage] = useState(1);

  // Compute unique categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ['Wszystkie', ...Array.from(set)];
  }, [projects]);

  // Filter projects by category
  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'Wszystkie') return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  const totalPages = Math.ceil(filteredProjects.length / PAGE_SIZE) || 1;
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProjects = filteredProjects.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleStartRename = (proj: ProjectItem) => {
    setEditingId(proj.id);
    setEditTitle(proj.title);
  };

  const handleSaveRename = (id: string) => {
    if (editTitle.trim() && onRenameProject) {
      onRenameProject(id, editTitle.trim());
    }
    setEditingId(null);
  };

  return (
    <section className="space-y-4 pt-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Folder className="w-4 h-4 text-blue-600" />
          <h2 className="text-sm font-bold text-slate-800">Twoje tablice robocze</h2>
          <span className="text-xs text-slate-400 font-semibold ml-1" suppressHydrationWarning>
            {isMounted ? `(${filteredProjects.length})` : ''}
          </span>
        </div>

        {/* Dynamic Category Filter Chips */}
        {categories.length > 2 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
            <Filter className="w-3 h-3 text-slate-400 shrink-0 mr-1" />
            {categories.map((cat) => {
              const count = cat === 'Wszystkie' ? projects.length : projects.filter((p) => p.category === cat).length;
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => {
                    setSelectedCategory(cat);
                    setCurrentPage(1);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 ease-out cursor-pointer flex items-center gap-1 hover:scale-105 active:scale-95 ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300'
                  }`}
                >
                  <span>{cat}</span>
                  <span className={`text-[10px] ${isActive ? 'text-blue-200' : 'text-slate-400'}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {!isMounted ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="bg-white rounded-xl border border-slate-200/60 p-3.5 space-y-3 animate-pulse"
            >
              <div className="w-full h-28 rounded-lg bg-slate-100" />
              <div className="h-3 bg-slate-100 rounded w-3/4" />
              <div className="h-2 bg-slate-100 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="p-10 text-center bg-white rounded-xl border border-dashed border-slate-200 shadow-2xs">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3">
            <Folder className="w-5 h-5" />
          </div>
          <h3 className="text-xs font-bold text-slate-800 mb-1">
            {selectedCategory === 'Wszystkie' ? 'Brak zapisanych tablic' : `Brak tablic w kategorii: ${selectedCategory}`}
          </h3>
          <p className="text-xs text-slate-500 mb-4 max-w-sm mx-auto">
            Stwórz swoją pierwszą tablicę lub wybierz gotowy szablon edukacyjny z góry.
          </p>
          <button
            onClick={onNewProject}
            className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 hover:scale-105 active:scale-95 text-white text-xs font-semibold rounded-lg transition-all duration-150 shadow-2xs cursor-pointer"
          >
            Stwórz nową tablicę
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {paginatedProjects.map((proj) => (
              <div
                key={proj.id}
                className="group relative bg-white rounded-xl border border-slate-200/90 hover:border-blue-400 hover:shadow-lg hover:-translate-y-1 active:scale-[0.99] transition-all duration-200 ease-out flex flex-col justify-between p-3.5 shadow-2xs"
              >
                <Link href={`/canvas/${proj.id}`} className="block flex-1">
                  {/* Visual Thumbnail Preview Container */}
                  <div className="w-full h-28 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden mb-3 group-hover:border-blue-200 transition-colors relative">
                    {proj.thumbnailUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={proj.thumbnailUrl}
                        alt={proj.title}
                        className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-300 ease-out"
                      />
                    ) : (
                      <div className="text-slate-300 group-hover:text-blue-500 group-hover:scale-110 transition-all duration-300 flex flex-col items-center gap-1">
                        <Folder className="w-8 h-8" />
                        <span className="text-[10px] text-slate-400 font-medium">Otwórz tablicę</span>
                      </div>
                    )}
                  </div>

                  {/* Title and date */}
                  {editingId === proj.id ? (
                    <div
                      className="flex items-center gap-1 mb-1.5"
                      onClick={(e) => e.preventDefault()}
                    >
                      <input
                        type="text"
                        autoFocus
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveRename(proj.id);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                        className="text-xs font-bold px-2 py-0.5 border border-blue-400 rounded-md focus:outline-none w-full"
                      />
                      <button
                        onClick={() => handleSaveRename(proj.id)}
                        className="p-1 text-white bg-blue-600 hover:bg-blue-700 rounded-md"
                        title="Zapisz"
                      >
                        <Check className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="p-1 text-slate-400 hover:text-slate-700 rounded-md"
                        title="Anuluj"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-1 mb-1">
                      <h3 className="text-xs font-bold text-slate-800 group-hover:text-blue-600 transition truncate flex-1">
                        {proj.title}
                      </h3>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleStartRename(proj);
                        }}
                        className="p-1 text-slate-300 hover:text-slate-600 hover:bg-slate-100 rounded-md transition opacity-0 group-hover:opacity-100"
                        title="Zmień nazwę"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}

                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                    <Clock className="w-3 h-3" />
                    <span>{proj.updatedAt}</span>
                  </div>
                </Link>

                {/* Card Footer with AI Category Badge */}
                <div className="pt-2 mt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded border transition-colors ${getCategoryColor(
                      proj.category
                    )}`}
                  >
                    {proj.category || 'Ogólne'}
                  </span>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (confirm(`Czy na pewno chcesz usunąć tablicę "${proj.title}"?`)) {
                        onDeleteProject(proj.id);
                      }
                    }}
                    className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 hover:scale-110 active:scale-90 rounded-md transition-all duration-150 cursor-pointer"
                    title="Usuń tablicę"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Controls for User Boards */}
          {totalPages > 1 && (
            <div className="pt-4 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                Strona <strong className="text-slate-800">{safePage}</strong> z{' '}
                <strong className="text-slate-800">{totalPages}</strong> (12 tablic na stronę)
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={safePage === 1}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white hover:bg-slate-50 hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100 disabled:cursor-not-allowed transition-all duration-150 shadow-2xs cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Poprzednia</span>
                </button>

                <div className="flex items-center gap-1 px-1">
                  {Array.from({ length: totalPages }).map((_, idx) => {
                    const pageNum = idx + 1;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`w-7 h-7 rounded-lg text-xs font-bold transition-all duration-150 hover:scale-105 active:scale-95 cursor-pointer ${
                          safePage === pageNum
                            ? 'bg-blue-600 text-white shadow-2xs'
                            : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage === totalPages}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white hover:bg-slate-50 hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100 disabled:cursor-not-allowed transition-all duration-150 shadow-2xs cursor-pointer"
                >
                  <span>Następna</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
};
