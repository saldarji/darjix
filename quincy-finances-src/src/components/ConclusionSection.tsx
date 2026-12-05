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

const GLOSSARY = [
  {
    term: 'Short-Term IOUs (Bond Anticipation Notes / BANs)',
    plain:
      'Temporary ~1-year construction loans. Quincy has $562M of them coming due in Aug & Oct 2027, up from $231M in May 2025.',
  },
  {
    term: 'Pension Obligation Bonds (POBs)',
    plain:
      'Money Quincy borrowed in 2021 ($475M) to invest for retiree pensions, locking in a $37.2M/yr payment through 2040.',
  },
  {
    term: 'Downtown Financing (DIF)',
    plain:
      'Loans ($355.5M) for Quincy Center garages and streets meant to be paid back by new downtown taxes—backed by all homeowners if growth falls short.',
  },
  {
    term: 'Proposition 2½ (The 2.5% Tax Cap)',
    plain:
      'Massachusetts law limiting yearly property tax increases to 2.5% plus new building growth, unless voters approve an override.',
  },
  {
    term: 'Free Cash & Stabilization (Rainy-Day Savings)',
    plain:
      'Unrestricted emergency savings ($12.6M total: $2.06M Free Cash + $10.54M Stabilization) to handle budget surprises.',
  },
];

export const ConclusionSection: React.FC = () => {
  return (
    <div className="space-y-10">
      {/* Header */}
      <header className="space-y-3 max-w-3xl">
        <span className="text-xs font-mono uppercase tracking-widest text-rose-800 font-semibold block">
          Part 8 of 8 • What Happens Next
        </span>
        <h1 className="fluid-section-title font-serif font-bold text-slate-900">
          The Bottom Line &amp; What Quincy Residents Can Do
        </h1>
        <p className="text-base sm:text-lg text-slate-700 leading-relaxed">
          Quincy’s borrowing paid for real things residents use—new schools, seawalls, a police
          headquarters, and a rebuilt downtown. At the same time, carrying{' '}
          <strong className="text-slate-900">$1.55 billion in principal</strong> (
          <strong className="text-slate-900">$1.87 billion with interest</strong>),{' '}
          <strong className="text-rose-800">$562M in short-term IOUs due in 2027</strong>, and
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

      {/* Plain-English Glossary */}
      <section className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 space-y-4">
        <h2 className="text-lg font-serif font-bold text-slate-900">
          Plain-English Glossary
        </h2>
        <dl className="divide-y divide-stone-100">
          {GLOSSARY.map((g) => (
            <div key={g.term} className="py-3 first:pt-0 last:pb-0">
              <dt className="text-sm font-semibold text-slate-900">{g.term}</dt>
              <dd className="text-sm text-slate-600 mt-0.5">{g.plain}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Quiet Sources Attribution */}
      <section className="p-5 sm:p-6 rounded-2xl bg-paper-100 border border-stone-200 text-xs text-slate-600 space-y-2">
        <h2 className="font-mono uppercase tracking-wider font-semibold text-slate-700">
          Data Sources &amp; Methodology
        </h2>
        <p className="leading-relaxed">
          All Quincy figures are drawn from the City of Quincy’s Official Statements dated July 1,
          2025, July 14, 2026, and September 10, 2026 (public municipal securities filings accessed
          via MSRB EMMA), the City of Quincy’s Audited Financial Statements (FY2025), the City’s
          FY2026 Debt Overview (May 2025), Massachusetts Division of Local Services (DLS) Municipal
          Databank reports, and U.S. Treasury public debt statistics.
        </p>
      </section>
    </div>
  );
};
