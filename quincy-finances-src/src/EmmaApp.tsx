import React, { useId, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpDown,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Filter,
  Info,
  Landmark,
  Search,
  X,
} from 'lucide-react';
import {
  EmmaDebtBucket,
  EmmaIssueRecord,
  QUINCY_EMMA_ISSUES,
  QUINCY_EMMA_METADATA,
} from './data/quincyEmmaData';

type SortField =
  | 'dated_date'
  | 'outstanding_amount'
  | 'final_maturity_date'
  | 'series'
  | 'bucket';
type SortDirection = 'ascending' | 'descending';
type EraFilter = 'all' | '2024-2026' | '2020-2023' | '2015-2019' | '2008-2014';
type StatusFilter = 'all' | 'active';

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

const BUCKET_META: Record<
  EmmaDebtBucket,
  {
    shortLabel: string;
    badgeClass: string;
    cardAccentClass: string;
    note: string;
  }
> = {
  'short-term-ban': {
    shortLabel: 'Short-Term BAN',
    badgeClass: 'bg-rose-100 text-rose-900 border-rose-300',
    cardAccentClass: 'border-rose-500 bg-rose-50/70',
    note: 'Up from $230.9M in May 2025 (+143%); includes $326.5M DIF notes',
  },
  pob: {
    shortLabel: 'Pension Bond (POB)',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
    cardAccentClass: 'border-amber-500 bg-amber-50/70',
    note: '$475.0M original par; ~$37.17M/yr debt service through FY2040',
  },
  dif: {
    shortLabel: 'Standalone DIF Bonds',
    badgeClass: 'bg-teal-100 text-teal-900 border-teal-300',
    cardAccentClass: 'border-teal-500 bg-teal-50/70',
    note: 'Plus $13.8M DIF in multipurpose bonds & $326.5M in DIF BANs',
  },
  'long-term-go': {
    shortLabel: 'Long-Term GO Bond',
    badgeClass: 'bg-blue-100 text-blue-900 border-blue-300',
    cardAccentClass: 'border-blue-500 bg-blue-50/70',
    note: 'General, School, Public Safety, Water/Sewer & CPA bond series',
  },
};

function formatDisplayDate(iso: string): string {
  if (!iso) return '—';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const [y, m, d] = parts.map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

function formatExactDollars(amount: number | null | undefined): string {
  if (amount == null) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatCompactDollars(amount: number): string {
  if (amount >= 1_000_000_000) {
    return `$${(amount / 1_000_000_000).toFixed(2)}B`;
  }
  if (amount >= 1_000_000) {
    return `$${(amount / 1_000_000).toFixed(1)}M`;
  }
  return formatExactDollars(amount);
}

export function EmmaApp() {
  const captionId = useId();
  const searchInputId = useId();
  const eraSelectId = useId();
  const statusSelectId = useId();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBucket, setSelectedBucket] = useState<'all' | EmmaDebtBucket>('all');
  const [selectedEra, setSelectedEra] = useState<EraFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortField, setSortField] = useState<SortField>('dated_date');
  const [sortDir, setSortDir] = useState<SortDirection>('descending');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set(['P3408283']));
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState('');

  const summary = QUINCY_EMMA_METADATA.official_debt_summary;

  const filteredAndSortedIssues = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = QUINCY_EMMA_ISSUES.filter((issue) => {
      if (selectedBucket !== 'all' && issue.debt_bucket !== selectedBucket) {
        return false;
      }

      if (statusFilter === 'active' && issue.issue_status !== 'active') {
        return false;
      }

      if (selectedEra !== 'all' && issue.dated_year != null) {
        const y = issue.dated_year;
        if (selectedEra === '2024-2026' && (y < 2024 || y > 2026)) return false;
        if (selectedEra === '2020-2023' && (y < 2020 || y > 2023)) return false;
        if (selectedEra === '2015-2019' && (y < 2015 || y > 2019)) return false;
        if (selectedEra === '2008-2014' && (y < 2008 || y > 2014)) return false;
      }

      if (q) {
        const projectText = issue.projects.map((p) => `${p.purpose} ${p.category}`).join(' ');
        const haystack = [
          issue.issue_id,
          issue.series_description,
          issue.bucket_label,
          issue.sub_category,
          issue.dated_date,
          issue.maturity_range_display,
          issue.tax_status,
          issue.notes,
          projectText,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    const factor = sortDir === 'ascending' ? 1 : -1;

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case 'dated_date':
          cmp = (a.dated_date || '').localeCompare(b.dated_date || '');
          break;
        case 'outstanding_amount':
          cmp = (a.outstanding_amount ?? -1) - (b.outstanding_amount ?? -1);
          break;
        case 'final_maturity_date':
          cmp = (a.final_maturity_date || '').localeCompare(b.final_maturity_date || '');
          break;
        case 'series':
          cmp = collator.compare(a.series_description, b.series_description);
          break;
        case 'bucket':
          cmp = collator.compare(a.bucket_label, b.bucket_label);
          break;
      }
      if (cmp === 0) {
        cmp = (b.dated_date || '').localeCompare(a.dated_date || '');
      }
      return factor * cmp;
    });
  }, [searchQuery, selectedBucket, selectedEra, statusFilter, sortField, sortDir]);

  const filteredTotals = useMemo(() => {
    let outstandingSum = 0;
    let parSum = 0;
    let activeCount = 0;
    for (const row of filteredAndSortedIssues) {
      if (row.issue_status === 'active') {
        activeCount += 1;
        outstandingSum += row.outstanding_amount || 0;
        parSum += row.par_amount || 0;
      }
    }
    return { outstandingSum, parSum, activeCount };
  }, [filteredAndSortedIssues]);

  const handleSort = (field: SortField, label: string) => {
    let nextDir: SortDirection = 'ascending';
    if (sortField === field) {
      nextDir = sortDir === 'ascending' ? 'descending' : 'ascending';
    } else if (
      field === 'dated_date' ||
      field === 'outstanding_amount' ||
      field === 'final_maturity_date'
    ) {
      nextDir = 'descending';
    }
    setSortField(field);
    setSortDir(nextDir);
    setStatusMessage(
      `Sorted by ${label}, ${nextDir}, ${filteredAndSortedIssues.length} issues shown`
    );
  };

  const toggleExpand = (issueId: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(issueId)) {
        next.delete(issueId);
      } else {
        next.add(issueId);
      }
      return next;
    });
  };

  const handleCopyUrl = async (issueId: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(issueId);
      setTimeout(() => {
        setCopiedId((curr) => (curr === issueId ? null : curr));
      }, 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedBucket('all');
    setSelectedEra('all');
    setStatusFilter('all');
    setStatusMessage(`Filters cleared. Showing all ${QUINCY_EMMA_ISSUES.length} issues.`);
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedBucket !== 'all' ||
    selectedEra !== 'all' ||
    statusFilter !== 'all';

  const downloadCsv = () => {
    const headers = [
      'issue_id',
      'series_description',
      'issue_status',
      'debt_bucket',
      'bucket_label',
      'sub_category',
      'dated_date',
      'first_maturity_date',
      'final_maturity_date',
      'par_amount',
      'outstanding_amount',
      'amount_basis',
      'coupon_range',
      'tax_status',
      'emma_issue_url',
      'official_statement_pdf_url',
      'notes',
    ];
    const escapeCsv = (val: unknown) => {
      const str = val == null ? '' : String(val);
      if (/[",\n]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };
    const lines = [
      headers.join(','),
      ...filteredAndSortedIssues.map((row: EmmaIssueRecord) =>
        headers.map((h) => escapeCsv(row[h as keyof EmmaIssueRecord])).join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n') + '\n'], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'quincy_emma_issues.csv';
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const downloadJson = () => {
    const payload = {
      metadata: QUINCY_EMMA_METADATA,
      filtered_count: filteredAndSortedIssues.length,
      filtered_active_outstanding_sum: filteredTotals.outstandingSum,
      issues: filteredAndSortedIssues,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2) + '\n'], {
      type: 'application/json',
    });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'quincy_emma_compendium.json';
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const banGrowthDollars =
    summary.short_term_bans_principal - summary.may_2025_reported_bans_principal;
  const banGrowthPct = Math.round(
    (banGrowthDollars / summary.may_2025_reported_bans_principal) * 100
  );

  return (
    <div className="min-h-screen bg-paper-50 text-slate-900 flex flex-col">
      <div role="status" className="sr-status">
        {statusMessage}
      </div>

      {/* Sticky Top Header */}
      <div className="sticky top-0 z-40">
        <header
          className="bg-paper-50/95 backdrop-blur border-b border-stone-300"
          style={{
            fontFamily:
              '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
            fontFeatureSettings: 'normal',
          }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-6">
              <a
                href="https://darjix.com/"
                className="text-[28.125px] leading-[33.75px] font-bold text-black tracking-wider shrink-0"
              >
                DARJIX
              </a>
              <div className="hidden sm:flex items-center gap-6 text-[13.125px] font-medium text-slate-600">
                <a href="https://darjix.com/about" className="hover:text-black transition-colors">
                  About
                </a>
                <a href="https://darjix.com/contact" className="hover:text-black transition-colors">
                  Contact
                </a>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <a
                href="/quincy-finances"
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Quincy Debt Analysis</span>
              </a>
              <a
                href={QUINCY_EMMA_METADATA.emma_issuer_url}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-stone-100 text-slate-900 border border-stone-300 hover:bg-stone-200 transition-colors"
              >
                <span>Quincy on MSRB EMMA</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </header>
      </div>

      {/* Main Content */}
      <main className="flex-grow">
        {/* Hero & Official Debt Totals Banner */}
        <section className="py-10 md:py-14 border-b border-stone-300 bg-gradient-to-b from-paper-100 to-paper-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono uppercase tracking-widest text-rose-800 font-bold mb-3">
              <Landmark className="w-4 h-4" aria-hidden="true" />
              <span>MSRB EMMA Securities Disclosures • As of Sept 28, 2026</span>
            </div>

            <h1 className="fluid-section-title font-serif font-bold text-slate-900 max-w-4xl">
              What Quincy Actually Owes: Bond-by-Bond EMMA Debt Compendium
            </h1>

            <p className="mt-3 text-base sm:text-lg text-slate-700 max-w-4xl">
              While the City of Quincy has not updated its local online Debt Overview since May 2025,
              federal securities rules require the City to disclose its complete debt ledger on{' '}
              <strong>MSRB EMMA</strong> whenever it borrows. Per the City Treasurer’s{' '}
              <a
                href={summary.source_pdf_url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-rose-800 underline underline-offset-2 hover:text-rose-950"
              >
                September 2026 Official Statement
              </a>
              , Quincy’s direct debt principal now stands at{' '}
              <strong>{formatExactDollars(summary.total_direct_debt_principal)}</strong>—or{' '}
              <strong>{formatExactDollars(summary.total_direct_debt_with_interest)}</strong>{' '}
              including contracted bond and note interest.
            </p>

            {/* Headline Official Debt Scorecard */}
            <div className="mt-7 bg-white rounded-2xl border-2 border-slate-900 shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-4 mb-5">
                <div>
                  <span className="text-xs font-mono uppercase tracking-wider font-bold text-slate-600 block">
                    Official Treasurer’s Direct Debt Summary (Sept 28, 2026 Filing)
                  </span>
                  <h2 className="text-lg sm:text-xl font-serif font-bold text-slate-900 mt-0.5">
                    City-Wide Debt Totals Verified from MSRB EMMA Official Statements
                  </h2>
                </div>
                <a
                  href={summary.source_pdf_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold bg-rose-700 text-white hover:bg-rose-800 transition-colors"
                >
                  <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sept 2026 Official Statement PDF (pp. 44–46)</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-slate-900 text-white">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-amber-300 block">
                    Total Direct Debt (Principal)
                  </span>
                  <span className="text-2xl sm:text-3xl font-serif font-bold mt-1 block">
                    {formatExactDollars(summary.total_direct_debt_principal)}
                  </span>
                  <span className="text-xs text-slate-300 mt-1.5 block">
                    <strong>{formatCompactDollars(summary.total_direct_debt_with_interest)}</strong>{' '}
                    ({formatExactDollars(summary.total_direct_debt_with_interest)}) incl.{' '}
                    {formatCompactDollars(
                      summary.long_term_bonds_interest + summary.short_term_bans_est_interest
                    )}{' '}
                    interest
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-blue-50/80 border border-blue-200">
                  <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-blue-900 block">
                    Long-Term Bonds Principal
                  </span>
                  <span className="text-2xl font-serif font-bold text-slate-900 mt-1 block">
                    {formatExactDollars(summary.long_term_bonds_principal)}
                  </span>
                  <span className="text-xs text-slate-700 mt-1.5 block">
                    Includes <strong>$432.9M</strong> Pension Bonds, <strong>$323.5M</strong> General,{' '}
                    <strong>$82.1M</strong> School, <strong>$86.9M</strong> Water/Sewer &amp;{' '}
                    <strong>$29.0M</strong> DIF
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-rose-50 border border-rose-300">
                  <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-rose-900 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-700" aria-hidden="true" />
                    <span>Short-Term BANs (Due 2027)</span>
                  </span>
                  <span className="text-2xl font-serif font-bold text-rose-900 mt-1 block">
                    {formatExactDollars(summary.short_term_bans_principal)}
                  </span>
                  <span className="text-xs text-slate-800 mt-1.5 block">
                    Up <strong>+{banGrowthPct}%</strong> (+{formatCompactDollars(banGrowthDollars)})
                    from $230.9M in May 2025; <strong>$326.5M</strong> is Quincy Center DIF
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-300">
                  <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-amber-900 block">
                    Authorized Unissued Debt
                  </span>
                  <span className="text-2xl font-serif font-bold text-slate-900 mt-1 block">
                    {formatExactDollars(summary.authorized_unissued_total)}
                  </span>
                  <span className="text-xs text-slate-700 mt-1.5 block">
                    $532.0M already issued as BANs + <strong>$159.5M</strong> approved borrowing yet
                    to be issued (plus $664.8M Net OPEB)
                  </span>
                </div>
              </div>
            </div>

            {/* Interactive Filterable Bucket Subtotals */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              <button
                type="button"
                onClick={() => {
                  setSelectedBucket('all');
                  setStatusMessage(`Showing all ${QUINCY_EMMA_METADATA.total_issues} EMMA series`);
                }}
                className={`text-left p-4 rounded-xl border-2 transition-all ${
                  selectedBucket === 'all'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-[4px_4px_0px_0px_rgba(241,86,46,1)]'
                    : 'bg-white text-slate-900 border-stone-300 hover:border-slate-900'
                }`}
              >
                <span
                  className={`text-[11px] font-mono uppercase tracking-wider block ${
                    selectedBucket === 'all' ? 'text-amber-300' : 'text-slate-500'
                  }`}
                >
                  All Tracked EMMA Series
                </span>
                <span className="text-xl font-serif font-bold mt-1 block">
                  {formatCompactDollars(QUINCY_EMMA_METADATA.tracked_emma_series_outstanding_sum)}
                </span>
                <span
                  className={`text-xs mt-1 block ${
                    selectedBucket === 'all' ? 'text-slate-200' : 'text-slate-600'
                  }`}
                >
                  {QUINCY_EMMA_METADATA.active_issues} active • {QUINCY_EMMA_METADATA.refunded_issues}{' '}
                  refunded • {QUINCY_EMMA_METADATA.sub_cusip_listings} sub-CUSIPs
                </span>
              </button>

              {(['short-term-ban', 'pob', 'dif', 'long-term-go'] as EmmaDebtBucket[]).map(
                (bucket) => {
                  const count = QUINCY_EMMA_METADATA.bucket_counts[bucket] || 0;
                  const bucketTotal = QUINCY_EMMA_METADATA.bucket_outstanding_totals[bucket] || 0;
                  const meta = BUCKET_META[bucket];
                  const active = selectedBucket === bucket;
                  return (
                    <button
                      key={bucket}
                      type="button"
                      onClick={() => {
                        const next = active ? 'all' : bucket;
                        setSelectedBucket(next);
                        setStatusMessage(
                          next === 'all'
                            ? `Filter cleared. Showing all ${QUINCY_EMMA_METADATA.total_issues} issues`
                            : `Filtered to ${meta.shortLabel}: ${count} series (${formatCompactDollars(bucketTotal)})`
                        );
                      }}
                      className={`text-left p-4 rounded-xl border-2 transition-all ${
                        active
                          ? `${meta.cardAccentClass} border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]`
                          : 'bg-white border-stone-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-slate-700">
                          {meta.shortLabel}
                        </span>
                        <span className="text-[11px] font-mono text-slate-500">
                          {count} {count === 1 ? 'issue' : 'issues'}
                        </span>
                      </div>
                      <span className="text-xl font-serif font-bold text-slate-900 mt-1 block">
                        {formatExactDollars(bucketTotal)}
                      </span>
                      <span className="text-xs text-slate-600 mt-1 block line-clamp-2">
                        {meta.note}
                      </span>
                    </button>
                  );
                }
              )}
            </div>
          </div>
        </section>

        {/* Controls & Table Section */}
        <section className="py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            {/* Search & Filters Card */}
            <div className="bg-white rounded-2xl border-2 border-slate-900 shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] p-4 sm:p-6">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                {/* Search Box */}
                <div className="md:col-span-6">
                  <label
                    htmlFor={searchInputId}
                    className="block text-xs font-mono uppercase tracking-wider font-bold text-slate-700 mb-1.5"
                  >
                    Search Series, Project Purpose, or Issue ID
                  </label>
                  <div className="relative">
                    <Search
                      className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id={searchInputId}
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Try: Squantum, Public Safety, Cemetery, Fire Engines, DIF, P3408283..."
                      className="w-full pl-9 pr-3 py-2 text-sm bg-paper-50 border border-stone-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white"
                    />
                  </div>
                </div>

                {/* Issuance Era */}
                <div className="md:col-span-3">
                  <label
                    htmlFor={eraSelectId}
                    className="block text-xs font-mono uppercase tracking-wider font-bold text-slate-700 mb-1.5"
                  >
                    Dated Year Window
                  </label>
                  <select
                    id={eraSelectId}
                    value={selectedEra}
                    onChange={(e) => setSelectedEra(e.target.value as EraFilter)}
                    className="w-full px-3 py-2 text-sm bg-paper-50 border border-stone-300 rounded-lg text-slate-900 focus:border-slate-900 focus:bg-white"
                  >
                    <option value="all">All Years (2008–2026)</option>
                    <option value="2024-2026">2024–2026 (Recent &amp; Active BANs)</option>
                    <option value="2020-2023">2020–2023 (POB &amp; Low-Rate Era)</option>
                    <option value="2015-2019">2015–2019 (DIF &amp; Capital Expansion)</option>
                    <option value="2008-2014">2008–2014 (Legacy &amp; Refunded)</option>
                  </select>
                </div>

                {/* Status Filter */}
                <div className="md:col-span-3">
                  <label
                    htmlFor={statusSelectId}
                    className="block text-xs font-mono uppercase tracking-wider font-bold text-slate-700 mb-1.5"
                  >
                    Series Status
                  </label>
                  <select
                    id={statusSelectId}
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                    className="w-full px-3 py-2 text-sm bg-paper-50 border border-stone-300 rounded-lg text-slate-900 focus:border-slate-900 focus:bg-white"
                  >
                    <option value="all">All 36 EMMA Listings</option>
                    <option value="active">Active Debt Only (28 Series)</option>
                  </select>
                </div>
              </div>

              {/* Status & Export Bar */}
              <div className="mt-4 pt-4 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono text-slate-700">
                  <Filter className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                  <span>
                    Showing <strong>{filteredAndSortedIssues.length}</strong> of{' '}
                    <strong>{QUINCY_EMMA_METADATA.total_issues}</strong> listings • Filtered Active
                    Subtotal:{' '}
                    <strong className="text-slate-900">
                      {formatExactDollars(filteredTotals.outstandingSum)}
                    </strong>
                  </span>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-rose-100 text-rose-900 border border-rose-300 font-semibold hover:bg-rose-200 transition-colors"
                    >
                      <X className="w-3 h-3" aria-hidden="true" />
                      <span>Reset Filters</span>
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={downloadCsv}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold bg-stone-100 text-slate-900 border border-stone-300 hover:bg-stone-200 transition-colors"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
                    <span>Export CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={downloadJson}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold bg-stone-100 text-slate-900 border border-stone-300 hover:bg-stone-200 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                    <span>Export JSON</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Expand Tip */}
            <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-stone-100 border border-stone-300 text-xs text-slate-700">
              <Info className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                <strong>Click any row’s chevron (▸) to inspect itemized projects:</strong> Expanding
                a bond or BAN reveals every capital project authorization inside that borrowing
                (schools, downtown DIF, fire engines, roads, seawalls, land purchases). Searching
                above also searches inside all project line-items!
              </p>
            </div>

            {/* Data Table */}
            <div className="bg-white rounded-2xl border-2 border-slate-900 shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] overflow-hidden">
              <div
                tabIndex={0}
                role="region"
                aria-labelledby={captionId}
                className="emma-table-wrapper"
              >
                <table className="emma-table w-full text-left text-sm">
                  <caption id={captionId} className="sr-only">
                    City of Quincy MSRB EMMA Bond and Note Series Compendium with Dollar Amounts
                  </caption>
                  <thead className="bg-slate-900 text-white text-xs font-mono uppercase tracking-wider">
                    <tr>
                      <th
                        scope="col"
                        aria-sort={sortField === 'series' ? sortDir : undefined}
                        className="border-b border-slate-800"
                      >
                        <button
                          type="button"
                          aria-description="Sortable"
                          onClick={() => handleSort('series', 'Issue Description')}
                        >
                          <span>Issue / Series Description</span>
                          <ArrowUpDown
                            className="w-3.5 h-3.5 shrink-0 sort-glyph"
                            aria-hidden="true"
                          />
                        </button>
                      </th>
                      <th
                        scope="col"
                        aria-sort={sortField === 'bucket' ? sortDir : undefined}
                        className="border-b border-slate-800 w-44"
                      >
                        <button
                          type="button"
                          aria-description="Sortable"
                          onClick={() => handleSort('bucket', 'Debt Bucket')}
                        >
                          <span>Debt Bucket</span>
                          <ArrowUpDown
                            className="w-3.5 h-3.5 shrink-0 sort-glyph"
                            aria-hidden="true"
                          />
                        </button>
                      </th>
                      <th
                        scope="col"
                        aria-sort={sortField === 'outstanding_amount' ? sortDir : undefined}
                        className="border-b border-slate-800 w-48"
                      >
                        <button
                          type="button"
                          aria-description="Sortable"
                          onClick={() => handleSort('outstanding_amount', 'Principal Amount')}
                        >
                          <span>Principal Amount</span>
                          <ArrowUpDown
                            className="w-3.5 h-3.5 shrink-0 sort-glyph"
                            aria-hidden="true"
                          />
                        </button>
                      </th>
                      <th
                        scope="col"
                        aria-sort={sortField === 'dated_date' ? sortDir : undefined}
                        className="border-b border-slate-800 w-32"
                      >
                        <button
                          type="button"
                          aria-description="Sortable"
                          onClick={() => handleSort('dated_date', 'Dated Date')}
                        >
                          <span>Dated</span>
                          <ArrowUpDown
                            className="w-3.5 h-3.5 shrink-0 sort-glyph"
                            aria-hidden="true"
                          />
                        </button>
                      </th>
                      <th
                        scope="col"
                        aria-sort={sortField === 'final_maturity_date' ? sortDir : undefined}
                        className="border-b border-slate-800 w-40"
                      >
                        <button
                          type="button"
                          aria-description="Sortable"
                          onClick={() => handleSort('final_maturity_date', 'Final Maturity')}
                        >
                          <span>Maturity</span>
                          <ArrowUpDown
                            className="w-3.5 h-3.5 shrink-0 sort-glyph"
                            aria-hidden="true"
                          />
                        </button>
                      </th>
                      <th scope="col" className="px-4 py-3 border-b border-slate-800 text-right w-44">
                        EMMA Source
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-stone-200">
                    {filteredAndSortedIssues.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-12 text-center text-slate-600">
                          No Quincy EMMA series match your current filters.{' '}
                          <button
                            type="button"
                            onClick={resetFilters}
                            className="font-semibold text-rose-800 underline hover:text-rose-950"
                          >
                            Reset all filters
                          </button>
                        </td>
                      </tr>
                    ) : (
                      filteredAndSortedIssues.map((issue) => {
                        const isExpanded = expandedIds.has(issue.issue_id);
                        const meta = BUCKET_META[issue.debt_bucket];
                        const isInactive = issue.issue_status !== 'active';

                        return (
                          <React.Fragment key={issue.issue_id}>
                            <tr
                              className={`transition-colors align-top ${
                                isInactive
                                  ? 'bg-stone-50/70 text-slate-600 hover:bg-stone-100/80'
                                  : 'hover:bg-paper-100/70'
                              }`}
                            >
                              <td className="px-4 py-3.5">
                                <div className="flex items-start gap-2.5">
                                  <button
                                    type="button"
                                    onClick={() => toggleExpand(issue.issue_id)}
                                    aria-expanded={isExpanded}
                                    aria-label={`Toggle project details for ${issue.series_description}`}
                                    className="mt-0.5 p-1 rounded hover:bg-stone-200 text-slate-600 shrink-0"
                                  >
                                    {isExpanded ? (
                                      <ChevronDown className="w-4 h-4" aria-hidden="true" />
                                    ) : (
                                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                                    )}
                                  </button>
                                  <div>
                                    <div
                                      className={`font-semibold leading-snug ${
                                        isInactive ? 'text-slate-700' : 'text-slate-900'
                                      }`}
                                    >
                                      {issue.series_description}
                                    </div>
                                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
                                      <span className="px-1.5 py-0.5 rounded bg-stone-100 text-slate-700 border border-stone-300">
                                        ID:{' '}
                                        {issue.issue_id.length > 12
                                          ? `${issue.issue_id.slice(0, 10)}…`
                                          : issue.issue_id}
                                      </span>
                                      {issue.projects.length > 0 && (
                                        <button
                                          type="button"
                                          onClick={() => toggleExpand(issue.issue_id)}
                                          className="px-1.5 py-0.5 rounded bg-slate-900 text-amber-300 font-semibold hover:bg-slate-800"
                                        >
                                          {issue.projects.length}{' '}
                                          {issue.projects.length === 1 ? 'project' : 'projects'} ▾
                                        </button>
                                      )}
                                      {issue.coupon_range && (
                                        <span className="px-1.5 py-0.5 rounded bg-paper-100 text-slate-700 border border-stone-200">
                                          {issue.coupon_range}
                                        </span>
                                      )}
                                      {issue.tax_status !== 'Tax-Exempt' && (
                                        <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 font-semibold">
                                          {issue.tax_status}
                                        </span>
                                      )}
                                      {issue.issue_status === 'refunded' && (
                                        <span className="px-1.5 py-0.5 rounded bg-stone-200 text-slate-700 border border-stone-300">
                                          Refunded / Retired
                                        </span>
                                      )}
                                      {issue.issue_status === 'sub-cusip' && (
                                        <span className="px-1.5 py-0.5 rounded bg-stone-200 text-slate-700 border border-stone-300">
                                          Insured Sub-CUSIP
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </td>

                              <td className="px-4 py-3.5">
                                <span
                                  className={`inline-block text-xs font-mono font-semibold px-2.5 py-1 rounded-full border ${meta.badgeClass}`}
                                >
                                  {meta.shortLabel}
                                </span>
                              </td>

                              <td className="px-4 py-3.5 font-mono whitespace-nowrap">
                                {issue.issue_status === 'sub-cusip' ? (
                                  <div>
                                    <span className="text-xs text-slate-500">Included in</span>
                                    <div className="text-xs font-semibold text-slate-700">
                                      {issue.parent_issue_id}
                                    </div>
                                  </div>
                                ) : issue.issue_status === 'refunded' ? (
                                  <div>
                                    <span className="text-sm font-bold text-slate-500">$0</span>
                                    <div className="text-[11px] text-slate-500">
                                      {issue.amount_basis}
                                    </div>
                                  </div>
                                ) : (
                                  <div>
                                    <div className="text-sm font-bold text-slate-900">
                                      {formatExactDollars(issue.outstanding_amount)}
                                    </div>
                                    {issue.par_amount != null &&
                                      issue.par_amount !== issue.outstanding_amount && (
                                        <div className="text-[11px] text-slate-500">
                                          Orig: {formatExactDollars(issue.par_amount)}
                                        </div>
                                      )}
                                    <div className="text-[10px] text-slate-500 mt-0.5">
                                      {issue.amount_basis}
                                    </div>
                                  </div>
                                )}
                              </td>

                              <td className="px-4 py-3.5 font-mono text-xs text-slate-800 whitespace-nowrap">
                                <time dateTime={issue.dated_date}>
                                  {formatDisplayDate(issue.dated_date)}
                                </time>
                              </td>

                              <td className="px-4 py-3.5 font-mono text-xs text-slate-800">
                                <div className="font-semibold">{issue.maturity_range_display}</div>
                                {issue.tenor_years != null && (
                                  <div className="text-[11px] text-slate-500 mt-0.5">
                                    {issue.tenor_years.toFixed(1)} yr span
                                  </div>
                                )}
                              </td>

                              <td className="px-4 py-3.5 text-right whitespace-nowrap">
                                <div className="inline-flex flex-col items-end gap-1.5">
                                  <a
                                    href={issue.emma_issue_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold bg-slate-900 text-white hover:bg-rose-700 transition-colors"
                                  >
                                    <span>View on EMMA</span>
                                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                                  </a>
                                  {issue.official_statement_pdf_url && (
                                    <a
                                      href={issue.official_statement_pdf_url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-rose-800 hover:underline"
                                    >
                                      <FileText className="w-3 h-3" aria-hidden="true" />
                                      <span>Official Statement PDF</span>
                                    </a>
                                  )}
                                </div>
                              </td>
                            </tr>

                            {isExpanded && (
                              <tr className="bg-paper-100/90">
                                <td colSpan={6} className="px-6 py-5 border-t border-stone-200">
                                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
                                    {/* Left Column: Metadata & Direct Links */}
                                    <div className="lg:col-span-5 space-y-3">
                                      <div>
                                        <span className="font-mono uppercase tracking-wider font-bold text-slate-500 block mb-1">
                                          Series Summary &amp; Disclosure Notes
                                        </span>
                                        <p className="text-slate-800 leading-relaxed">
                                          {issue.notes ||
                                            'Open the EMMA listing to inspect CUSIP-9 serial tranches, Official Statement PDF, and secondary market trades.'}
                                        </p>
                                      </div>

                                      <div className="grid grid-cols-2 gap-2 p-3 rounded-lg bg-white border border-stone-200 font-mono">
                                        <div>
                                          <span className="text-[10px] uppercase text-slate-500 block">
                                            EMMA Issue ID
                                          </span>
                                          <span className="font-semibold text-slate-900 break-all">
                                            {issue.issue_id}
                                          </span>
                                        </div>
                                        <div>
                                          <span className="text-[10px] uppercase text-slate-500 block">
                                            Tax Status
                                          </span>
                                          <span className="font-semibold text-slate-900">
                                            {issue.tax_status}
                                          </span>
                                        </div>
                                        <div>
                                          <span className="text-[10px] uppercase text-slate-500 block">
                                            First Maturity
                                          </span>
                                          <time
                                            dateTime={issue.first_maturity_date}
                                            className="text-slate-900"
                                          >
                                            {formatDisplayDate(issue.first_maturity_date)}
                                          </time>
                                        </div>
                                        <div>
                                          <span className="text-[10px] uppercase text-slate-500 block">
                                            Final Maturity
                                          </span>
                                          <time
                                            dateTime={issue.final_maturity_date}
                                            className="text-slate-900"
                                          >
                                            {formatDisplayDate(issue.final_maturity_date)}
                                          </time>
                                        </div>
                                      </div>

                                      <div className="flex flex-wrap items-center gap-2">
                                        <a
                                          href={issue.emma_issue_url}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-white border border-stone-300 font-mono font-semibold text-slate-900 hover:border-slate-900"
                                        >
                                          <span>Open IssueView/Details</span>
                                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                        </a>
                                        {issue.official_statement_pdf_url && (
                                          <a
                                            href={issue.official_statement_pdf_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-rose-50 border border-rose-300 font-mono font-semibold text-rose-900 hover:border-rose-700"
                                          >
                                            <FileText className="w-3 h-3" aria-hidden="true" />
                                            <span>Open Official Statement PDF</span>
                                          </a>
                                        )}
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleCopyUrl(issue.issue_id, issue.emma_issue_url)
                                          }
                                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-white border border-stone-300 font-mono text-slate-700 hover:border-slate-900"
                                        >
                                          {copiedId === issue.issue_id ? (
                                            <>
                                              <Check
                                                className="w-3 h-3 text-teal-700"
                                                aria-hidden="true"
                                              />
                                              <span>Copied URL</span>
                                            </>
                                          ) : (
                                            <>
                                              <Copy className="w-3 h-3" aria-hidden="true" />
                                              <span>Copy EMMA URL</span>
                                            </>
                                          )}
                                        </button>
                                      </div>
                                    </div>

                                    {/* Right Column: Itemized Project Authorizations */}
                                    <div className="lg:col-span-7">
                                      <span className="font-mono uppercase tracking-wider font-bold text-slate-500 block mb-2">
                                        Itemized Capital Projects Funded ({issue.projects.length})
                                      </span>
                                      {issue.projects.length === 0 ? (
                                        <div className="p-3 rounded-lg bg-white border border-stone-200 text-slate-600">
                                          {issue.issue_status === 'refunded'
                                            ? 'This historical series was refunded into a subsequent lower-rate bond issue ($0 remaining on original CUSIPs).'
                                            : 'Principal is tracked under the primary parent bond series.'}
                                        </div>
                                      ) : (
                                        <div className="bg-white rounded-lg border border-stone-300 overflow-hidden max-h-64 overflow-y-auto">
                                          <table className="w-full text-left text-xs">
                                            <thead className="bg-stone-100 text-slate-700 font-mono sticky top-0">
                                              <tr>
                                                <th scope="col" className="px-3 py-2">
                                                  Project / Purpose
                                                </th>
                                                <th scope="col" className="px-3 py-2">
                                                  Category
                                                </th>
                                                <th scope="col" className="px-3 py-2 text-right">
                                                  Allocated Amount
                                                </th>
                                              </tr>
                                            </thead>
                                            <tbody className="divide-y divide-stone-200">
                                              {issue.projects.map((proj, idx) => (
                                                <tr key={`${proj.purpose}-${idx}`}>
                                                  <td className="px-3 py-1.5 text-slate-900 font-medium">
                                                    {proj.purpose}
                                                  </td>
                                                  <td className="px-3 py-1.5 text-slate-600 font-mono text-[11px]">
                                                    {proj.category}
                                                  </td>
                                                  <td className="px-3 py-1.5 text-right font-mono font-semibold text-slate-900 whitespace-nowrap">
                                                    {formatExactDollars(proj.amount)}
                                                  </td>
                                                </tr>
                                              ))}
                                            </tbody>
                                          </table>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })
                    )}
                  </tbody>

                  {/* Table Footer Totals */}
                  <tfoot className="bg-slate-900 text-white font-mono text-xs">
                    <tr>
                      <td colSpan={2} className="px-4 py-4">
                        <div className="font-bold uppercase tracking-wider text-amber-300">
                          Total Across Shown Active EMMA Series ({filteredTotals.activeCount}{' '}
                          active)
                        </div>
                        <div className="text-[11px] text-slate-300 mt-0.5 font-sans">
                          Excludes refunded series ($0) and insured sub-CUSIP duplicates.
                          {!hasActiveFilters && (
                            <>
                              {' '}
                              Official city-wide direct debt incl. non-EMMA MCWT/MWRA state loans
                              ($42.6M) &amp; FY25–26 paydowns is{' '}
                              <strong className="text-white">
                                {formatExactDollars(summary.total_direct_debt_principal)}
                              </strong>
                              .
                            </>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="text-base font-bold text-amber-300">
                          {formatExactDollars(filteredTotals.outstandingSum)}
                        </div>
                        <div className="text-[11px] text-slate-300">
                          Orig Par: {formatExactDollars(filteredTotals.parSum)}
                        </div>
                      </td>
                      <td colSpan={3} className="px-4 py-4 text-right text-[11px] text-slate-300">
                        {!hasActiveFilters && (
                          <div>
                            <span className="block text-white font-semibold">
                              Incl. Contracted Interest:{' '}
                              {formatExactDollars(summary.total_direct_debt_with_interest)}
                            </span>
                            <span>Source: Sept 28, 2026 Official Statement (pp. 44–46)</span>
                          </div>
                        )}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-300 py-10 border-t border-slate-800 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
          <div>
            <p className="font-semibold text-white">
              Quincy Municipal Debt Compendium • Source Data: MSRB EMMA Official Statements &amp;
              Audited Financial Statements
            </p>
            <p className="text-slate-400 mt-1">
              Independent civic research on Darjix.com. Not investment, municipal, or legal advice.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-mono">
            <a href="/quincy-finances" className="text-amber-300 hover:underline">
              ← Quincy Debt Explained
            </a>
            <a
              href={QUINCY_EMMA_METADATA.emma_issuer_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-300 hover:text-white inline-flex items-center gap-1"
            >
              <span>MSRB EMMA Quincy Profile</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
