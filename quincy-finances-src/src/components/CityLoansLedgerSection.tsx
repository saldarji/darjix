import React, { useId, useMemo, useState } from 'react';
import {
  EmmaDebtBucket,
  QUINCY_EMMA_ISSUES,
  QUINCY_EMMA_METADATA,
} from '../data/quincyEmmaData';
import { ChevronDown, ChevronRight, Search, X } from 'lucide-react';

type BucketFilter = 'all' | EmmaDebtBucket;

const BUCKET_LABELS: Record<EmmaDebtBucket, { label: string; pillClass: string }> = {
  'short-term-ban': {
    label: 'Short-Term IOU (BAN)',
    pillClass: 'bg-rose-50 text-rose-900 border-rose-200',
  },
  pob: {
    label: 'Pension Loan',
    pillClass: 'bg-amber-50 text-amber-900 border-amber-200',
  },
  dif: {
    label: 'Downtown (DIF)',
    pillClass: 'bg-teal-50 text-teal-900 border-teal-200',
  },
  'long-term-go': {
    label: 'City Bond',
    pillClass: 'bg-blue-50 text-blue-900 border-blue-200',
  },
};

function formatDollars(amount: number | null | undefined): string {
  if (amount == null) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(iso: string): string {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export const CityLoansLedgerSection: React.FC = () => {
  const searchId = useId();
  const [query, setQuery] = useState('');
  const [bucket, setBucket] = useState<BucketFilter>('all');
  const [showRetired, setShowRetired] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set(['P3408283']));

  const filteredLoans = useMemo(() => {
    const q = query.trim().toLowerCase();
    return QUINCY_EMMA_ISSUES.filter((item) => {
      if (item.issue_status === 'sub-cusip') return false;
      if (!showRetired && item.issue_status !== 'active') return false;
      if (bucket !== 'all' && item.debt_bucket !== bucket) return false;
      if (q) {
        const projectsText = item.projects.map((p) => `${p.purpose} ${p.category}`).join(' ');
        const hay = [
          item.issue_id,
          item.series_description,
          item.sub_category,
          item.dated_date,
          formatDate(item.dated_date),
          item.maturity_range_display,
          item.notes,
          projectsText,
        ]
          .join(' ')
          .toLowerCase();
        if (!q.split(/\s+/).every((term) => hay.includes(term))) return false;
      }
      return true;
    });
  }, [query, bucket, showRetired]);

  const activeTotal = useMemo(
    () =>
      filteredLoans.reduce(
        (sum, row) => sum + (row.issue_status === 'active' ? row.outstanding_amount || 0 : 0),
        0
      ),
    [filteredLoans]
  );

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const summary = QUINCY_EMMA_METADATA.official_debt_summary;

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="space-y-3">
        <span className="text-xs font-mono uppercase tracking-widest text-rose-800 font-semibold block">
          Part 3 of 10 • Borrowing Records
        </span>
        <h1 className="fluid-section-title font-serif font-bold text-slate-900">
          City Bond &amp; Note Filings (2008–2026)
        </h1>
        <p className="text-base sm:text-lg text-slate-700 leading-relaxed">
          The citywide total combines June 2026 bond balances and September 2026 notes.
          The filings below use different reporting dates and exclude some state loans.
          Expand a record for its source and project details. Project amounts can reflect
          original allocations or earlier balances.
        </p>
      </header>

      {/* Simple Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-xl bg-white border border-stone-200">
          <span className="text-xs font-mono uppercase text-slate-500 block">
            Total Direct Principal
          </span>
          <span className="text-2xl font-serif font-bold text-slate-900 mt-1 block">
            {formatDollars(summary.total_direct_debt_principal)}
          </span>
          <span className="text-xs text-slate-500 mt-0.5 block">
            Incl. $42.6M state water/sewer loans
          </span>
        </div>

        <div className="p-4 rounded-xl bg-white border border-stone-200">
          <span className="text-xs font-mono uppercase text-slate-500 block">
            Active Bond &amp; Note Series
          </span>
          <span className="text-2xl font-serif font-bold text-slate-900 mt-1 block">
            {QUINCY_EMMA_METADATA.active_issues} active loans
          </span>
          <span className="text-xs text-slate-500 mt-0.5 block">
            Plus {QUINCY_EMMA_METADATA.refunded_issues} paid-off / refinanced series
          </span>
        </div>

        <div className="p-4 rounded-xl bg-white border border-stone-200">
          <span className="text-xs font-mono uppercase text-slate-500 block">
            Authorization gap before September issue
          </span>
          <span className="text-2xl font-serif font-bold text-slate-900 mt-1 block">
            $159.5M
          </span>
          <span className="text-xs text-slate-500 mt-0.5 block">
            ~$691.5M authorized less $532M in notes, before $30M of new borrowing (p. 46)
          </span>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 space-y-4">
        <div className="relative">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search loans by issue ID, project or date"
            placeholder="Project, date or issue ID"
            className="w-full pl-10 pr-9 py-2.5 text-sm bg-paper-50 border border-stone-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: 'All Types' },
                { id: 'short-term-ban', label: 'Short-Term IOUs' },
                { id: 'pob', label: 'Pension Loan' },
                { id: 'dif', label: 'Downtown (DIF)' },
                { id: 'long-term-go', label: 'City Bonds' },
              ] as const
            ).map((opt) => {
              const active = bucket === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setBucket(opt.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-paper-50 text-slate-700 border-stone-200 hover:border-slate-400'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showRetired}
              onChange={(e) => setShowRetired(e.target.checked)}
              className="rounded border-stone-300"
            />
            <span>Include refinanced ($0) loans</span>
          </label>
        </div>

        <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-600">
          <span>
            Showing <strong>{filteredLoans.length}</strong> loans
          </span>
          <span>
            Selected active records (mixed dates):{' '}
            <strong className="text-slate-900">{formatDollars(activeTotal)}</strong>
          </span>
        </div>
      </div>

      {/* Clean Mobile-First Card List */}
      <div className="space-y-3">
        {filteredLoans.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center text-sm text-slate-600">
            No loans match that search.{' '}
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setBucket('all');
              }}
              className="underline font-semibold text-rose-800"
            >
              Show all loans
            </button>
          </div>
        ) : (
          filteredLoans.map((loan) => {
            const isExpanded = expandedIds.has(loan.issue_id);
            const meta = BUCKET_LABELS[loan.debt_bucket];
            const isRetired = loan.issue_status !== 'active';

            return (
              <article
                key={loan.issue_id}
                className={`rounded-2xl border transition-colors ${
                  isRetired
                    ? 'bg-stone-50 border-stone-200 text-slate-600'
                    : 'bg-white border-stone-200'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleExpand(loan.issue_id)}
                  aria-expanded={isExpanded}
                  className="w-full text-left p-4 sm:p-5 flex flex-col sm:flex-row items-start justify-between gap-4"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="mt-0.5 text-slate-500 shrink-0">
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                      )}
                    </span>
                    <div className="min-w-0 break-words">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span
                          className={`text-[11px] font-mono px-2 py-0.5 rounded-full border ${meta.pillClass}`}
                        >
                          {meta.label}
                        </span>
                        <span className="text-xs font-mono text-slate-500">
                          {formatDate(loan.dated_date)} • Matures {loan.maturity_range_display}
                        </span>
                      </div>
                      <h2 className="text-sm sm:text-base font-semibold text-slate-900 leading-snug">
                        {loan.series_description}
                      </h2>
                      {loan.projects.length > 0 && (
                        <span className="text-xs text-slate-500 mt-1 block">
                          {loan.projects.length}{' '}
                          {loan.projects.length === 1 ? 'project' : 'projects'} inside — tap to view
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    {loan.issue_status === 'refunded' ? (
                      <span className="text-sm font-mono font-semibold text-slate-500">$0</span>
                    ) : loan.issue_status === 'sub-cusip' ? (
                      <span className="text-xs font-mono text-slate-500">Sub-listing</span>
                    ) : (
                      <>
                        <span className="text-base sm:text-lg font-mono font-bold text-slate-900 block">
                          {formatDollars(loan.outstanding_amount)}
                        </span>
                        {loan.par_amount != null && loan.par_amount !== loan.outstanding_amount && (
                          <span className="text-[11px] font-mono text-slate-500 block">
                            Orig: {formatDollars(loan.par_amount)}
                          </span>
                        )}
                      </>
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-5 pb-5 pt-2 border-t border-stone-100 space-y-4 text-sm">
                    <p className="text-xs text-slate-600">
                      <a className="underline" href={loan.emma_issue_url}>EMMA {loan.issue_id}</a>
                      {loan.amount_basis && ` · ${loan.amount_basis}`}
                      {loan.official_statement_pdf_url && (
                        <> · <a className="underline" href={loan.official_statement_pdf_url}>Official statement (PDF)</a></>
                      )}
                    </p>
                    {loan.notes && <p className="text-slate-700 leading-relaxed">{loan.notes}</p>}

                    {loan.projects.length > 0 && (
                      <div className="space-y-2">
                        <h3 className="text-xs font-mono uppercase tracking-wider font-semibold text-slate-500">
                          {loan.debt_bucket === 'pob' ? 'June 2024 balance' : 'Reported project amounts'}
                        </h3>
                        <ul className="divide-y divide-stone-100 rounded-xl border border-stone-200 bg-paper-50 overflow-hidden">
                          {loan.projects.map((proj, idx) => (
                            <li
                              key={`${proj.purpose}-${idx}`}
                              className="px-3.5 py-2.5 flex items-baseline justify-between gap-3 text-xs sm:text-sm"
                            >
                              <span className="text-slate-800">{proj.purpose}</span>
                              <span className="font-mono font-semibold text-slate-900 shrink-0">
                                {formatDollars(proj.amount)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </div>
  );
};
