'use client';

import React from 'react';
import Link from 'next/link';
import { Folder, Clock, MoreVertical, Plus, Trash2 } from 'lucide-react';

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  updatedAt: string;
}

export interface ProjectGridProps {
  projects: ProjectItem[];
  onDeleteProject: (id: string) => void;
  onNewProject: () => void;
}

export const ProjectGrid: React.FC<ProjectGridProps> = ({
  projects,
  onDeleteProject,
  onNewProject,
}) => {
  return (
    <section className="space-y-3 pt-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Folder className="w-4 h-4 text-blue-600" />
          <h2 className="text-sm font-bold text-slate-800">Twoje tablice robocze</h2>
        </div>
        <span className="text-xs text-slate-400">Łącznie: {projects.length}</span>
      </div>

      {projects.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-slate-200">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3">
            <Folder className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800 mb-1">Brak zapisanych tablic</h3>
          <p className="text-xs text-slate-500 mb-4 max-w-sm mx-auto">
            Stwórz swoją pierwszą tablicę z inteligentnym asystentem AI, aby rozpocząć naukę.
          </p>
          <button
            onClick={onNewProject}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition shadow-sm"
          >
            Stwórz nową tablicę
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {projects.map((proj) => (
            <div
              key={proj.id}
              className="group relative bg-white rounded-2xl border border-slate-200/80 hover:border-blue-400 hover:shadow-md transition flex flex-col justify-between p-4"
            >
              <Link href={`/canvas/${proj.id}`} className="block flex-1">
                <div className="w-full h-24 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-300 group-hover:text-blue-500 group-hover:bg-blue-50/50 transition mb-3">
                  <Folder className="w-8 h-8" />
                </div>
                <h3 className="text-xs font-bold text-slate-800 group-hover:text-blue-600 transition truncate mb-1">
                  {proj.title}
                </h3>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                  <Clock className="w-3 h-3" />
                  <span>{proj.updatedAt}</span>
                </div>
              </Link>

              <div className="pt-2 mt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-[10px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                  {proj.category}
                </span>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    onDeleteProject(proj.id);
                  }}
                  className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                  title="Usuń projekt"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
