import React from 'react';

const RESIDENT_ACTIONS = [
  {
    title: 'Watch the $562M 2027 Loan Renewal',
    detail:
      'Before each spring budget cycle, ask the City Council how much of the $562M in short-term IOUs (due August and October 2027) has been locked into long-term loans—and at what interest rate.',
  },
  {
    title: 'Ask If New Projects Are Inside the Tax Cap',
    detail:
      'When the city proposes a big new project, ask whether it fits inside the regular budget (squeezing schools, fire, and roads) or goes to voters as a separate ballot question.',
  },
  {
    title: 'Ask for an Annual Downtown Scorecard',
    detail:
      'Request a simple yearly report showing whether new downtown Quincy Center taxes are actually paying 100% of downtown loan bills—or if homeowners are covering a gap.',
  },
  {
    title: 'Show Up at Spring Budget & Fall Tax Hearings',
    detail:
      'City Council Finance Committee hearings (May–June) and the fall tax-rate hearing are where residents can speak up on borrowing and rainy-day savings.',
  },
];

export const ConclusionSection: React.FC = () => {
  return (
    <div className="space-y-10">
      {/* Header */}
      <header className="space-y-3">
        <span className="text-xs font-mono uppercase tracking-widest text-rose-800 font-semibold block">
          Part 9 of 10 • What Happens Next
        </span>
        <h1 className="fluid-section-title font-serif font-bold text-slate-900">
          The Bottom Line &amp; What Quincy Residents Can Do
        </h1>
        <p className="text-base sm:text-lg text-slate-700 leading-relaxed">
          Quincy’s borrowing paid for real things residents use—new schools, seawalls, a police
          headquarters, and a rebuilt downtown. At the same time, carrying{' '}
          <strong className="text-slate-900">$1.55 billion in principal</strong> (
          <strong className="text-slate-900">$1.87 billion with estimated interest</strong>),{' '}
          <strong className="text-rose-800">including $562M in notes due in 2027</strong>, and
          just <strong className="text-slate-900">$12.6M in rainy-day savings</strong> leaves
          little room for error.
        </p>
      </header>

      {/* Action Checklist */}
      <section className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 space-y-5">
        <h2 className="text-xl font-serif font-bold text-slate-900">
          4 Concrete Things Residents Can Ask &amp; Do
        </h2>
        <ol className="space-y-4">
          {RESIDENT_ACTIONS.map((item, idx) => (
            <li key={item.title} className="flex items-start gap-3.5">
              <span className="w-6 h-6 rounded-full bg-slate-900 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <div>
                <h3 className="text-sm sm:text-base font-semibold text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-600 mt-0.5 leading-relaxed">{item.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
};
