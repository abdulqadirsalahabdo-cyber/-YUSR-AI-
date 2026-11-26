import React from 'react';
import { Server, X } from 'lucide-react';
import { UI_COPY } from '../data/translations.ts';
import type { Language } from '../types/yusr.ts';

interface ScaleBlueprintModalProps {
  isOpen: boolean;
  lang: Language;
  onClose: () => void;
}

export const ScaleBlueprintModal: React.FC<ScaleBlueprintModalProps> = ({
  isOpen,
  lang,
  onClose,
}) => {
  if (!isOpen) return null;
  const t = UI_COPY[lang].blueprint;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="blueprint-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl lg:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0F294A] text-white">
              <Server className="h-5 w-5" />
            </div>
            <div>
              <h2 id="blueprint-title" className="text-lg font-bold text-slate-900">
                {t.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{t.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            aria-label={t.closeBtn}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 divide-y divide-slate-200 border-y border-slate-200">
          {t.layers.map((layer) => (
            <div key={layer.name} className="py-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-sm font-bold text-[#0F294A]">{layer.name}</h3>
                <span className="text-xs font-medium text-[#0D9488]">{layer.costNote}</span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{layer.role}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="whitespace-nowrap rounded-lg bg-[#0F294A] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#173B69]"
          >
            {t.closeBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
