import React, { useId, useMemo, useState } from 'react';
import { QUINCY_EMMA_METADATA } from '../data/quincyEmmaData';
import { Search, X } from 'lucide-react';

type GlossaryCategory =
  | 'All'
  | 'City Borrowing'
  | 'Quincy Loan Buckets'
  | 'Taxes & Hidden Bills'
  | 'Agencies & Filings';

interface GlossaryEntry {
  term: string;
  aka?: string;
  category: Exclude<GlossaryCategory, 'All'>;
  plain: string;
}

const CATEGORIES: GlossaryCategory[] = [
  'All',
  'City Borrowing',
  'Quincy Loan Buckets',
  'Taxes & Hidden Bills',
  'Agencies & Filings',
];

const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  // City Borrowing
  {
    term: 'Principal vs. Interest',
    category: 'City Borrowing',
    plain:
      'Principal is the actual money Quincy borrowed ($1.55B). Interest is the extra fee paid to lenders for waiting to be paid back ($326M). Together, they make up Quincy’s $1.87B total debt tab.',
  },
  {
    term: 'Debt Service',
    category: 'City Borrowing',
    plain:
      'The city’s yearly loan payment—principal plus interest combined—just like a monthly mortgage payment. Quincy’s FY27 General Fund debt service is $94.6M/year, or nearly 1 in 5 budget dollars.',
  },
  {
    term: 'General Obligation (GO) Bond',
    category: 'City Borrowing',
    plain:
      'A long-term city loan (usually 15–30 years) backed by the city’s promise to use property taxes—whatever it takes—to pay lenders back.',
  },
  {
    term: 'Short-Term IOUs (Bond Anticipation Notes / BANs)',
    aka: 'Bridge Loans',
    category: 'City Borrowing',
    plain:
      'Temporary ~1-year construction loans used before locking in a long-term mortgage. Quincy has $562.0M coming due in August and October 2027 (up from $231M in May 2025).',
  },
  {
    term: 'Refunding (Refinancing)',
    category: 'City Borrowing',
    plain:
      'Paying off an older bond by taking out a new bond—usually to lock in a lower interest rate or stretch out payments, much like refinancing a home mortgage.',
  },
  {
    term: 'Authorized Unissued Debt',
    category: 'City Borrowing',
    plain:
      'Borrowing the City Council has already approved on paper, even if the final long-term loan hasn’t been issued yet. Quincy has $691.5M authorized unissued ($532.0M in notes plus $159.5M before the September issue).',
  },

  // Quincy Loan Buckets
  {
    term: 'Pension Obligation Bonds (POBs)',
    category: 'Quincy Loan Buckets',
    plain:
      'Money Quincy borrowed in 2021 ($475M original; $432.9M remaining) and invested in the stock market to fund retiree pensions. Principal payments run through FY2040.',
  },
  {
    term: 'Downtown Financing (DIF — District Improvement Financing)',
    category: 'Quincy Loan Buckets',
    plain:
      'Loans ($355.5M across long-term bonds and short-term IOUs) for Quincy Center garages, streets, and land. Meant to be paid back by new tax growth from downtown buildings—with the city responsible for any shortfall.',
  },
  {
    term: 'Enterprise Funds (Water & Sewer Debt)',
    aka: 'MWRA / MCWT Loans',
    category: 'Quincy Loan Buckets',
    plain:
      'Separate utility accounts for water and sewer infrastructure ($86.9M total), paid for by residents’ water and sewer bills rather than property taxes—including low-interest state loans from MWRA and MCWT.',
  },
  {
    term: 'Community Preservation Act (CPA) Debt',
    category: 'Quincy Loan Buckets',
    plain:
      'Loans ($29.9M) paid for by a dedicated property tax surcharge and state matching funds, used for parks, open space, and historic preservation.',
  },

  // Taxes & Hidden Bills
  {
    term: 'Levy Limit vs. Levy Ceiling',
    category: 'Taxes & Hidden Bills',
    plain:
      'Two separate Proposition 2½ caps: the Levy Ceiling ($622.7M in FY26) is 2.5% of all taxable property value in Quincy—a distant guardrail. The Annual Levy Limit ($358.9M in FY26) is the yearly "speed limit" (last year’s limit + 2.5% + new building growth), reached in FY28 in the illustrative scenario.',
  },
  {
    term: 'New Growth',
    category: 'Taxes & Hidden Bills',
    plain:
      'Extra property tax revenue added to Quincy’s Levy Limit each year from brand-new construction, condos, and major renovations—not from rising home values on existing houses.',
  },
  {
    term: 'Proposition 2½ (The 2.5% Tax Cap)',
    category: 'Taxes & Hidden Bills',
    plain:
      'The citywide levy limit normally grows by 2.5% plus new growth. Unused capacity can allow a larger increase in the actual levy. Voters can also approve overrides or exclusions.',
  },
  {
    term: 'Tax Levy',
    category: 'Taxes & Hidden Bills',
    plain:
      'The total dollar amount a city collects from all residential and commercial property taxes combined in a fiscal year ($334.8M in Quincy for FY26, up from $264.3M in FY23).',
  },
  {
    term: 'Unused (Excess) Levy Capacity',
    category: 'Taxes & Hidden Bills',
    plain:
      'The remaining gap between what a city actually taxes and its Annual Levy Limit. Quincy’s cushion shrank from $49.1M in FY23 to $24.05M in FY26—and the city expects to use most or all of it to balance FY27.',
  },
  {
    term: 'Override vs. Debt Exclusion',
    category: 'Taxes & Hidden Bills',
    plain:
      'Two ways voters can lift the 2.5% tax cap: an override permanently raises the city’s yearly tax limit (for ongoing costs like schools or police), while a debt exclusion temporarily raises taxes only until one specific building project is paid off.',
  },
  {
    term: 'Free Cash & Stabilization (Rainy-Day Savings)',
    category: 'Taxes & Hidden Bills',
    plain:
      'The guide combines $2.06M in certified free cash (July 2025) and $10.54M in stabilization (June 2026). Using stabilization requires a two-thirds City Council vote.',
  },
  {
    term: 'OPEB (Retiree Health Care Liability)',
    aka: 'Other Post-Employment Benefits',
    category: 'Taxes & Hidden Bills',
    plain:
      'The promised cost of health insurance for retired city workers. Unlike pensions, Quincy hasn’t pre-funded most of this bill—with $649.8M in city net liability (June 2025) and $15.0M for Quincy College (June 2024).',
  },
  {
    term: 'Unfunded Pension Liability (UAAL)',
    category: 'Taxes & Hidden Bills',
    plain:
      'The gap between what the pension system owes retirees and what’s currently in its investment account. An earlier projection put the system gap at $82.1M in July 2025. The city reports 98% funding on July 1, 2026 (pp. 50–51).',
  },

  // Agencies & Filings
  {
    term: 'Official Statement (OS)',
    category: 'Agencies & Filings',
    plain:
      'A disclosure booklet used in public bond and note offerings, detailing its debts, budget, and financial risks.',
  },
  {
    term: 'MSBA (Massachusetts School Building Authority)',
    category: 'Agencies & Filings',
    plain:
      'The state agency that reimburses cities for a share of approved public school construction costs (such as Squantum Elementary or Quincy High).',
  },
  {
    term: 'DLS (Massachusetts Division of Local Services)',
    category: 'Agencies & Filings',
    plain:
      'The state agency that tracks and publishes municipal budgets, tax rates, Free Cash, and debt data across all 351 Massachusetts cities and towns.',
  },
  {
    term: 'Credit Rating (Moody’s / S&P)',
    category: 'Agencies & Filings',
    plain:
      'A city’s "credit score". A strong rating lowers borrowing interest rates; a downgrade makes future city loans more expensive.',
  },
];

export const GlossarySection: React.FC = () => {
  const searchId = useId();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<GlossaryCategory>('All');

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_ENTRIES.filter((entry) => {
      if (category !== 'All' && entry.category !== category) return false;
      if (q) {
        const hay = `${entry.term} ${entry.aka ?? ''} ${entry.plain} ${entry.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => a.term.localeCompare(b.term));
  }, [query, category]);

  return (
    <div className="space-y-10">
      {/* Header */}
      <header className="space-y-3">
        <span className="text-xs font-mono uppercase tracking-widest text-rose-800 font-semibold block">
          Part 10 of 10 • Reference
        </span>
        <h1 className="fluid-section-title font-serif font-bold text-slate-900">
          Glossary &amp; Sources
        </h1>
        <p className="text-base sm:text-lg text-slate-700 leading-relaxed">
          Municipal finance is full of acronyms that can make simple ideas sound intimidating.
          Use this plain-English dictionary to decode any term in the guide—or look up the public
          filings behind the numbers.
        </p>
      </header>

      {/* Search & Category Filter */}
      <section className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-6 space-y-4">
        <div className="relative">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor={searchId} className="sr-only">
            Search glossary terms
          </label>
          <input
            id={searchId}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a term (e.g. BAN, DIF, OPEB, Prop 2½)…"
            className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-stone-300 bg-paper-50 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-700"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-paper-50 text-slate-700 border-stone-200 hover:border-slate-400'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </section>

      {/* Glossary List */}
      <section className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8">
        {filteredEntries.length === 0 ? (
          <p className="text-sm text-slate-600 text-center py-6">
            No matching terms found. Try clearing your search or selecting “All”.
          </p>
        ) : (
          <dl className="divide-y divide-stone-100">
            {filteredEntries.map((entry) => (
              <div key={entry.term} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <dt className="text-base font-semibold text-slate-900">
                    {entry.term}
                    {entry.aka && (
                      <span className="ml-2 text-xs font-normal text-slate-500">
                        ({entry.aka})
                      </span>
                    )}
                  </dt>
                  <span className="text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-paper-100 text-slate-600 border border-stone-200">
                    {entry.category}
                  </span>
                </div>
                <dd className="text-sm text-slate-700 leading-relaxed">{entry.plain}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>

      {/* Quiet Sources Attribution */}
      <section className="p-5 sm:p-6 rounded-2xl bg-paper-100 border border-stone-200 text-xs text-slate-600 space-y-2">
        <h2 className="font-mono uppercase tracking-wider font-semibold text-slate-700">
          Data Sources &amp; Methodology
        </h2>
        <p className="leading-relaxed">
          Sources include the City of Quincy’s Official Statements dated July 1,
          2025, July 14, 2026, and September 10, 2026 (plus historical 2012 and 2014 Official
          Statements, public municipal securities filings accessed via MSRB EMMA), the City of
          Quincy’s Audited Financial Statements (FY2025), the City’s FY2026 Debt Overview (May
          2025), Massachusetts Division of Local Services (DLS) Municipal Databank reports, and
          U.S. Treasury public debt statistics.
        </p>
        <p>
          <a className="underline" href={QUINCY_EMMA_METADATA.official_debt_summary.source_pdf_url}>
            September 2026 Official Statement (PDF)
          </a> — levy capacity (p. 24), budget (p. 28), reserves (pp. 40–41),
          direct debt and debt service (pp. 44–46), retirement benefits (pp. 49–53).
          See also the <a className="underline" href={QUINCY_EMMA_METADATA.emma_issuer_url}>Quincy EMMA filings</a>.
        </p>
        <p>
          Principal combines June 30 bonds and September notes. Interest includes scheduled
          bond interest ($296.45M) and current note interest ($29.49M). The July and September
          covers specify 5% coupons on $361,780,739 for 380/360 years and $200,222,182 for
          374/360 years, respectively. The resulting $1,872,248,741 excludes future refinancing. Household figures assume 44,800
          households. Reserve figures combine July 2025 free cash and June 2026 stabilization.
          Calculator inputs and future levy scenarios are illustrative.
        </p>
      </section>
    </div>
  );
};
