import React, { useState } from 'react';
import { QUINCY_HEADLINE_METRICS } from '../data/quincyFinancesData';

interface SimpleBucket {
  id: string;
  title: string;
  amountM: number;
  sharePct: number;
  colorHex: string;
  badgeText: string;
  badgeClass: string;
  plainSummary: string;
  whyCityDidIt: string;
  whyItMattersToYou: string;
  examples: string[];
}

const SIMPLE_BUCKETS: SimpleBucket[] = [
  {
    id: 'core-capital',
    title: '1. Everyday City Needs (Schools, Roads & Water)',
    amountM: 522.4,
    sharePct: 33.8,
    colorHex: '#3182ed',
    badgeText: 'Normal Borrowing',
    badgeClass: 'bg-blue-50 text-blue-900 border-blue-200',
    plainSummary:
      'Regular long-term loans (like a 20- or 30-year home mortgage) used to build schools, fix water pipes, and buy land.',
    whyCityDidIt:
      'So the people using a new school or fire station over the next 25 years help pay for it over time instead of all in one year.',
    whyItMattersToYou:
      'Under Massachusetts’ 2.5% tax-cap rule, Quincy didn’t ask voters for special "debt exclusions" for these loans. That means every loan payment squeezes the regular budget for teachers, firefighters, and road crews.',
    examples: [
      'Public safety buildings, animal shelter, parks & seawalls ($323.5M)',
      'School construction & renovations ($82.1M)',
      'Water, sewer & open-space land preservation ($116.8M)',
    ],
  },
  {
    id: 'pension-loan',
    title: '2. The Pension Investment Loan',
    amountM: 432.9,
    sharePct: 28.0,
    colorHex: '#d9a126',
    badgeText: 'Stock Market Bet',
    badgeClass: 'bg-amber-50 text-amber-900 border-amber-200',
    plainSummary:
      'In late 2021, Quincy borrowed $475M (now $432.9M left) and put it into the city retirement fund, betting investments would grow faster than the loan’s 2.89% interest rate.',
    whyCityDidIt:
      'To wipe out a $426.7M retiree pension shortfall all at once and lock in low 2021 interest rates.',
    whyItMattersToYou:
      'It’s like borrowing against your house to invest in the stock market. After market losses in 2022, an $82.1M pension gap reopened—so taxpayers now pay BOTH the unbreakable $37.2M/yr loan bill AND extra pension catch-up payments.',
    examples: [
      '$475M borrowed in Dec 2021 ($574.8M total with interest)',
      '$37.2M locked-in yearly payment every year until 2040',
      'Plus $82.1M remaining pension gap & $664.8M in retiree health-care IOUs',
    ],
  },
  {
    id: 'downtown-dif',
    title: '3. Downtown Quincy Center Loans',
    amountM: 355.5,
    sharePct: 23.0,
    colorHex: '#1d8a7d',
    badgeText: 'High Risk',
    badgeClass: 'bg-teal-50 text-teal-900 border-teal-200',
    plainSummary:
      'Loans for downtown parking garages, streets, and utilities ($326.5M in temporary 1-year IOUs + $29.0M in long-term bonds).',
    whyCityDidIt:
      'To attract new downtown buildings and restaurants, hoping taxes from those new buildings would pay off the loans.',
    whyItMattersToYou:
      'Over 90% of this downtown debt is still sitting on temporary 1-year IOUs coming due in 2027. And if new downtown taxes fall short, homeowners across all of Quincy are legally on the hook to pay the rest.',
    examples: [
      '$326.5M in short-term downtown IOUs coming due in Aug & Oct 2027',
      '$29.0M in long-term downtown bonds',
      'Another $350.5M already approved by the City Council but not borrowed yet',
    ],
  },
  {
    id: 'short-term-capital',
    title: '4. Short-Term “Bridge” IOUs (Outside Downtown)',
    amountM: 235.5,
    sharePct: 15.2,
    colorHex: '#d4421e',
    badgeText: 'Due in 2027',
    badgeClass: 'bg-rose-50 text-rose-900 border-rose-200',
    plainSummary:
      'Temporary 1-year construction loans for schools, the new police headquarters, roads, and even fire trucks and school buses.',
    whyCityDidIt:
      'To pay contractors while buildings are still under construction, before locking in a 20- to 30-year loan.',
    whyItMattersToYou:
      'Combined with the downtown IOUs above, Quincy has $562.0M in temporary loans—more than double what it had in May 2025. All $562M comes due in Aug–Oct 2027 at today’s higher interest rates.',
    examples: [
      'Squantum Elementary School construction (~$81.7M)',
      'New Public Safety Headquarters ($62.1M)',
      'Roads, water/sewer & vehicles like fire engines and buses ($91.7M)',
    ],
  },
];

export const DebtAnatomySection: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(SIMPLE_BUCKETS[0].id);
  const selected = SIMPLE_BUCKETS.find((b) => b.id === selectedId) ?? SIMPLE_BUCKETS[0];

  return (
    <div className="space-y-10">
      {/* Header */}
      <header className="space-y-3 max-w-3xl">
        <span className="text-xs font-mono uppercase tracking-widest text-rose-800 font-semibold block">
          Part 2 of 8 • Where the Money Went
        </span>
        <h1 className="fluid-section-title font-serif font-bold text-slate-900">
          What Quincy Actually Borrowed $1.55 Billion For
        </h1>
        <p className="text-base sm:text-lg text-slate-700 leading-relaxed">
          Most cities mainly borrow with regular 20-year loans for schools and water pipes. What
          makes Quincy unusual is that{' '}
          <strong className="text-slate-900">two-thirds of its $1.55 billion principal</strong> is
          tied up in three riskier buckets: a stock-market pension loan, downtown redevelopment
          loans, and $562M in temporary 1-year IOUs.
        </p>
      </header>

      {/* Visual Bar */}
      <section className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-mono uppercase tracking-wider font-semibold text-slate-500">
            Tap any piece to read what it is ($1,546.3M total principal)
          </span>
        </div>

        {/* Horizontal Proportional Bar */}
        <div
          className="h-10 w-full rounded-xl overflow-hidden flex gap-0.5 bg-stone-100 p-0.5 border border-stone-200"
          role="group"
          aria-label="Breakdown of Quincy's $1,546.3M debt principal"
        >
          {SIMPLE_BUCKETS.map((b) => {
            const active = b.id === selected.id;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelectedId(b.id)}
                style={{ width: `${b.sharePct}%`, backgroundColor: b.colorHex }}
                aria-label={`${b.title}: $${b.amountM}M (${b.sharePct}%)`}
                className={`h-full transition-opacity rounded-sm ${
                  active ? 'opacity-100 ring-2 ring-slate-900' : 'opacity-70 hover:opacity-95'
                }`}
              />
            );
          })}
        </div>

        {/* Mobile-friendly tappable list */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SIMPLE_BUCKETS.map((b) => {
            const active = b.id === selected.id;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelectedId(b.id)}
                className={`text-left p-4 rounded-xl border transition-all ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-paper-50 text-slate-900 border-stone-200 hover:border-slate-400'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-xs font-mono">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: b.colorHex }}
                    />
                    <span className={active ? 'text-slate-300' : 'text-slate-500'}>
                      {b.sharePct}% of debt
                    </span>
                  </span>
                  <span
                    className={`text-[11px] font-mono px-2 py-0.5 rounded-full border ${
                      active ? 'bg-white/15 text-white border-white/20' : b.badgeClass
                    }`}
                  >
                    {b.badgeText}
                  </span>
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold leading-snug">{b.title}</span>
                  <span className="text-lg font-mono font-bold shrink-0">
                    ${b.amountM.toFixed(1)}M
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Selected Bucket Plain-English Card */}
      <article
        aria-live="polite"
        className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-3 pb-4 border-b border-stone-200">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-slate-500 block">
              Selected Bucket
            </span>
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 mt-0.5">
              {selected.title}
            </h2>
          </div>
          <span className="text-2xl font-mono font-bold text-slate-900">
            ${selected.amountM.toFixed(1)}M
          </span>
        </div>

        <p className="text-base text-slate-800 leading-relaxed">{selected.plainSummary}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-4 sm:p-5 rounded-xl bg-paper-50 border border-stone-200 space-y-2">
            <h3 className="text-xs font-mono uppercase tracking-wider font-bold text-slate-600">
              Why the city did it
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">{selected.whyCityDidIt}</p>
          </div>

          <div className="p-4 sm:p-5 rounded-xl bg-rose-50/70 border border-rose-200 space-y-2">
            <h3 className="text-xs font-mono uppercase tracking-wider font-bold text-rose-900">
              Why it matters to taxpayers
            </h3>
            <p className="text-sm text-rose-950 leading-relaxed">{selected.whyItMattersToYou}</p>
          </div>
        </div>

        <div className="pt-2 space-y-2">
          <h3 className="text-xs font-mono uppercase tracking-wider font-semibold text-slate-500">
            What’s inside this bucket:
          </h3>
          <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
            {selected.examples.map((ex) => (
              <li key={ex}>{ex}</li>
            ))}
          </ul>
          <p className="text-xs font-mono text-slate-500 pt-2">
            Household share of this bucket: ~$
            {Math.round(
              (selected.amountM * 1_000_000) / QUINCY_HEADLINE_METRICS.households
            ).toLocaleString()}{' '}
            per Quincy household
          </p>
        </div>
      </article>
    </div>
  );
};
