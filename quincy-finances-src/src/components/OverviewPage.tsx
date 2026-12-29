import React from 'react';
import { CHAPTERS, ChapterId } from '../chapters';
import { QUINCY_HEADLINE_METRICS } from '../data/quincyFinancesData';
import { ArrowRight } from 'lucide-react';

interface OverviewPageProps {
  onNavigate: (id: ChapterId) => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({ onNavigate }) => {
  const debtSharePct = (
    (QUINCY_HEADLINE_METRICS.fy2027TotalDebtServiceM /
      QUINCY_HEADLINE_METRICS.fy2027OperatingBudgetM) *
    100
  ).toFixed(1);

  return (
    <div className="space-y-12">
      {/* Minimalist Hero */}
      <header className="space-y-5">
        <p className="text-xs font-mono uppercase tracking-widest text-rose-800 font-semibold">
          City of Quincy, MA • Plain-English Citizen’s Guide
        </p>
        <h1 className="fluid-hero-title font-serif font-bold text-slate-900 tracking-tight">
          Quincy’s $1.87 Billion Debt, Explained Simply
        </h1>
        <p className="text-lg sm:text-xl text-slate-700 leading-relaxed">
          Over the last decade, Quincy has borrowed heavily to rebuild downtown, build new schools,
          and fund city pensions. The estimated payments on those existing obligations total{' '}
          <strong className="text-slate-900">$1.87 billion</strong>, and nearly{' '}
          <strong className="text-slate-900">1 out of every 5 budget dollars</strong> goes to
          paying off past loans.
        </p>
        <p className="text-base text-slate-600 leading-relaxed">
          You don’t need a finance degree to understand what’s going on. This short, 10-part guide
          walks through the numbers in plain English—using official city borrowing filings through
          September 2026.
        </p>

        <div className="pt-2">
          <button
            type="button"
            onClick={() => onNavigate('1-tax-bill')}
            className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-slate-900 text-white font-semibold text-base hover:bg-slate-800 transition-colors"
          >
            <span>Start the Guide (Part 1 of 10)</span>
            <ArrowRight className="w-4 h-4 text-amber-300" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Three Simple Headline Numbers */}
      <section aria-label="Key numbers at a glance" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-stone-200">
          <span className="text-xs font-mono uppercase text-slate-500 block">
            1. Total Debt + Interest
          </span>
          <span className="text-3xl font-serif font-bold text-slate-900 mt-1 block">$1.87B</span>
          <p className="text-sm text-slate-600 mt-2">
            $1,546.3M in borrowed principal plus $326M in estimated interest through current maturities. Across 44,800 households that averages{' '}
            <strong>$41,800 per household</strong>. Future refinancing costs are separate.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-stone-200">
          <span className="text-xs font-mono uppercase text-slate-500 block">
            2. Budget Squeeze
          </span>
          <span className="text-3xl font-serif font-bold text-rose-800 mt-1 block">
            {debtSharePct}¢ / $1
          </span>
          <p className="text-sm text-slate-600 mt-2">
            $94.6M of the $492.4M FY2027 General Fund budget goes to loan payments before funding schools
            or roads.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-stone-200">
          <span className="text-xs font-mono uppercase text-slate-500 block">
            3. Short-Term IOUs Due 2027
          </span>
          <span className="text-3xl font-serif font-bold text-slate-900 mt-1 block">$562M</span>
          <p className="text-sm text-slate-600 mt-2">
            Temporary “bridge” loans all coming due in Aug &amp; Oct 2027—while rainy-day savings
            are $12.6M.
          </p>
        </div>
      </section>

      {/* Clean Table of Contents */}
      <section aria-label="Guide chapters" className="space-y-4">
        <h2 className="text-sm font-mono uppercase tracking-wider font-semibold text-slate-500">
          What’s Inside This Guide
        </h2>
        <ol className="divide-y divide-stone-200 bg-white rounded-2xl border border-stone-200 overflow-hidden">
          {CHAPTERS.filter((c) => c.number > 0).map((chap) => (
            <li key={chap.id}>
              <button
                type="button"
                onClick={() => onNavigate(chap.id)}
                className="w-full text-left px-5 py-4 hover:bg-paper-100/70 transition-colors flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <span className="text-xs font-mono font-semibold text-rose-800 block">
                    Part {chap.number}
                  </span>
                  <span className="text-base font-serif font-bold text-slate-900 block">
                    {chap.fullTitle}
                  </span>
                  <span className="text-sm text-slate-600 block mt-0.5">{chap.subtitle}</span>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
};
