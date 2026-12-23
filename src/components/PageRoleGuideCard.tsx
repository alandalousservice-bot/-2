import React from 'react';
import { Info } from 'lucide-react';
import { PAGE_ROLE_GUIDES } from '../data/annualPlans';

type GuidePageKey = keyof typeof PAGE_ROLE_GUIDES;

interface PageRoleGuideCardProps {
  pageKey: GuidePageKey;
}

export function PageRoleGuideCard({ pageKey }: PageRoleGuideCardProps) {
  const guide = PAGE_ROLE_GUIDES[pageKey];
  if (!guide) return null;

  return (
    <div className="rounded-xl bg-sky-50/70 border border-sky-200/80 p-3 space-y-2">
      <div className="flex items-start gap-2">
        <Info className="w-4 h-4 text-[#0b4da2] shrink-0 mt-0.5" />
        <div className="min-w-0">
          <h3 className="font-display font-black text-xs text-[#0b3c85] leading-tight">
            دور الصفحة: {guide.title}
          </h3>
          <p className="text-[11px] text-slate-600 leading-relaxed mt-0.5">
            {guide.summary}
          </p>
        </div>
      </div>
      <div className="space-y-1 pt-1 border-t border-sky-200/60">
        {guide.zones.map((z, idx) => (
          <div key={idx} className="text-[11px] leading-snug">
            <span className="font-display font-bold text-[#0b4da2]">{z.zone}: </span>
            <span className="text-slate-700">{z.role}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
