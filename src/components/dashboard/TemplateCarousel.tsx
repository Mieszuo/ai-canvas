'use client';

import React, { useState } from 'react';
import { ArrowRight, BookOpen, GraduationCap, ChevronLeft, ChevronRight } from 'lucide-react';
import { KatexRenderer } from '../chat/KatexRenderer';
import { MATH_TEMPLATES, MathTemplate } from '../../lib/templates/math-templates';

export interface TemplateCarouselProps {
  templates?: MathTemplate[];
  userEducationLevelLabel?: string;
  onSelectTemplate: (template: MathTemplate) => void;
}

const ITEMS_PER_PAGE = 4;

export const TemplateCarousel: React.FC<TemplateCarouselProps> = ({
  templates = MATH_TEMPLATES,
  userEducationLevelLabel,
  onSelectTemplate,
}) => {
  const [currentPage, setCurrentPage] = useState(0);

  const totalPages = Math.ceil(templates.length / ITEMS_PER_PAGE);
  const visibleTemplates = templates.slice(
    currentPage * ITEMS_PER_PAGE,
    (currentPage + 1) * ITEMS_PER_PAGE
  );

  const handlePrev = () => {
    setCurrentPage((prev) => (prev > 0 ? prev - 1 : totalPages - 1));
  };

  const handleNext = () => {
    setCurrentPage((prev) => (prev < totalPages - 1 ? prev + 1 : 0));
  };

  return (
    <section className="space-y-3">
      {/* Header with Title and Rotation Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-blue-600" />
          <h2 className="text-sm font-bold text-slate-800">Gotowe szablony edukacyjne</h2>
          {userEducationLevelLabel && (
            <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full flex items-center gap-1">
              <GraduationCap className="w-3 h-3" />
              {userEducationLevelLabel}
            </span>
          )}
        </div>

        {/* Carousel Navigation Arrows & Page Dots */}
        <div className="flex items-center gap-2">
          {totalPages > 1 && (
            <div className="flex items-center gap-1 mr-1">
              {Array.from({ length: totalPages }).map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentPage(idx)}
                  className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                    currentPage === idx ? 'w-4 bg-blue-600' : 'w-1.5 bg-slate-200 hover:bg-slate-300'
                  }`}
                  title={`Strona ${idx + 1}`}
                />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center gap-1">
              <button
                onClick={handlePrev}
                className="p-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 hover:scale-105 active:scale-95 text-slate-600 transition-all duration-150 cursor-pointer shadow-2xs"
                title="Poprzednie szablony"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleNext}
                className="p-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 hover:scale-105 active:scale-95 text-slate-600 transition-all duration-150 cursor-pointer shadow-2xs"
                title="Kolejne szablony"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Grid displaying exactly max 4 templates at once */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {visibleTemplates.map((tmpl) => (
          <div
            key={tmpl.id}
            onClick={() => onSelectTemplate(tmpl)}
            className="group p-4 bg-white rounded-xl border border-slate-200/80 hover:border-blue-400 hover:shadow-lg hover:-translate-y-1 active:scale-[0.99] transition-all duration-200 ease-out cursor-pointer flex flex-col justify-between shadow-2xs animate-in fade-in"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                  {tmpl.category}
                </span>
                <span className="text-[10px] text-slate-400 font-medium">{tmpl.difficulty}</span>
              </div>

              <h3 className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition mb-1 line-clamp-1">
                {tmpl.title}
              </h3>
              <p className="text-[11px] text-slate-500 line-clamp-2 mb-3">
                {tmpl.description}
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <div className="text-xs text-slate-700 font-mono truncate max-w-[170px]">
                <KatexRenderer content={`$${tmpl.sampleFormula}$`} />
              </div>
              <div className="w-6 h-6 rounded-lg bg-slate-100 group-hover:bg-blue-600 group-hover:text-white group-hover:translate-x-0.5 flex items-center justify-center transition-all duration-200 shrink-0 ml-2">
                <ArrowRight className="w-3 h-3" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
