'use client';

import React from 'react';
import { ArrowRight, Sparkles, BookOpen, GraduationCap } from 'lucide-react';
import { KatexRenderer } from '../chat/KatexRenderer';
import { MATH_TEMPLATES, MathTemplate } from '../../lib/templates/math-templates';

export interface TemplateCarouselProps {
  templates?: MathTemplate[];
  userEducationLevelLabel?: string;
  onSelectTemplate: (template: MathTemplate) => void;
}

export const TemplateCarousel: React.FC<TemplateCarouselProps> = ({
  templates = MATH_TEMPLATES,
  userEducationLevelLabel,
  onSelectTemplate,
}) => {
  return (
    <section className="space-y-3">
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
        <span className="text-xs text-slate-400">Wybierz zadanie, aby rozpocząć naukę</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {templates.map((tmpl) => (
          <div
            key={tmpl.id}
            onClick={() => onSelectTemplate(tmpl)}
            className="group p-4 bg-white rounded-xl border border-slate-200/80 hover:border-blue-400 hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col justify-between shadow-2xs"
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
              <div className="w-6 h-6 rounded-lg bg-slate-100 group-hover:bg-blue-600 group-hover:text-white flex items-center justify-center transition shrink-0 ml-2">
                <ArrowRight className="w-3 h-3" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
