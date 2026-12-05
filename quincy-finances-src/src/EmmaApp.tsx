import React, { useId, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpDown,
  ChevronDown,
  ChevronRight,
  Copy,
  Check,
  Download,
  ExternalLink,
  FileSpreadsheet,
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

type SortField = 'dated_date' | 'final_maturity_date' | 'tenor_years' | 'series' | 'bucket';
type SortDirection = 'ascending' | 'descending';
type EraFilter = 'all' | '2024-2026' | '2020-2023' | '2015-2019' | '2008-2014';

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

const BUCKET_META: Record<
  EmmaDebtBucket,
  {
    shortLabel: string;
    badgeClass: string;
    cardAccentClass: string;
    description: string;
  }
> = {
  'short-term-ban': {
    shortLabel: 'Short-Term BAN',
    badgeClass: 'bg-rose-100 text-rose-900 border-rose-300',
    cardAccentClass: 'border-rose-500 bg-rose-50/70',
    description: 'Rolling <18-month Bond Anticipation Notes awaiting permanent takeout or rollover.',
  },
  pob: {
    shortLabel: 'Pension Bond (POB)',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
    cardAccentClass: 'border-amber-500 bg-amber-50/70',
    description: '2021 Taxable General Obligation Pension Bonds ($475M par, fixed ~$37.2M/yr through 2039).',
  },
  dif: {
    shortLabel: 'Quincy Center DIF',
    badgeClass: 'bg-teal-100 text-teal-900 border-teal-300',
    cardAccentClass: 'border-teal-500 bg-teal-50/70',
    description: 'District Improvement Financing bonds tied to downtown Quincy Center redevelopment.',
  },
  'long-term-go': {
    shortLabel: 'Long-Term GO Bond',
    badgeClass: 'bg-blue-100 text-blue-900 border-blue-300',
    cardAccentClass: 'border-blue-500 bg-blue-50/70',
    description: 'General Obligation Municipal Purpose, School, Public Safety, and Infrastructure bonds.',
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

function formatCurrency(amount: number | null): string {
  if (amount == null) return 'Pending OS extraction';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function EmmaApp() {
  const captionId = useId();
  const searchInputId = useId();
  const eraSelectId = useId();
  const subCatSelectId = useId();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBucket, setSelectedBucket] = useState<'all' | EmmaDebtBucket>('all');
  const [selectedEra, setSelectedEra] = useState<EraFilter>('all');
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('dated_date');
  const [sortDir, setSortDir] = useState<SortDirection>('descending');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState('');

  const subCategories = useMemo(() => {
    const set = new Set<string>();
    for (const item of QUINCY_EMMA_ISSUES) {
      set.add(item.sub_category);
    }
    return Array.from(set).sort((a, b) => collator.compare(a, b));
  }, []);

  const filteredAndSortedIssues = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = QUINCY_EMMA_ISSUES.filter((issue) => {
      if (selectedBucket !== 'all' && issue.debt_bucket !== selectedBucket) {
        return false;
      }

      if (selectedSubCategory !== 'all' && issue.sub_category !== selectedSubCategory) {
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
        const haystack = [
          issue.issue_id,
          issue.series_description,
          issue.bucket_label,
          issue.sub_category,
          issue.dated_date,
          issue.maturity_range_display,
          issue.tax_status,
          issue.notes,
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
        case 'final_maturity_date':
          cmp = (a.final_maturity_date || '').localeCompare(b.final_maturity_date || '');
          break;
        case 'tenor_years':
          cmp = (a.tenor_years ?? -1) - (b.tenor_years ?? -1);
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
  }, [searchQuery, selectedBucket, selectedEra, selectedSubCategory, sortField, sortDir]);

  const handleSort = (field: SortField, label: string) => {
    let nextDir: SortDirection = 'ascending';
    if (sortField === field) {
      nextDir = sortDir === 'ascending' ? 'descending' : 'ascending';
    } else if (field === 'dated_date' || field === 'final_maturity_date' || field === 'tenor_years') {
      nextDir = 'descending';
    }
    setSortField(field);
    setSortDir(nextDir);
    setStatusMessage(`Sorted by ${label}, ${nextDir}, ${filteredAndSortedIssues.length} issues shown`);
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
    setSelectedSubCategory('all');
    setStatusMessage(`Filters cleared. Showing all ${QUINCY_EMMA_ISSUES.length} issues.`);
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedBucket !== 'all' ||
    selectedEra !== 'all' ||
    selectedSubCategory !== 'all';

  const downloadCsv = () => {
    const headers = [
      'issue_id',
      'series_description',
      'debt_bucket',
      'bucket_label',
      'sub_category',
      'dated_date',
      'first_maturity_date',
      'final_maturity_date',
      'maturity_range_display',
      'tenor_years',
      'tax_status',
      'state_qualified',
      'par_amount',
      'emma_issue_url',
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

  const capturedDateDisplay = formatDisplayDate(QUINCY_EMMA_METADATA.captured_at.slice(0, 10));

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
                <span>Quincy $1.8B Debt Analysis</span>
              </a>
              <a
                href={QUINCY_EMMA_METADATA.emma_issuer_url}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-stone-100 text-slate-900 border border-stone-300 hover:bg-stone-200 transition-colors"
              >
                <span>Quincy Issuer Page on EMMA</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </header>
      </div>

      {/* Main Content */}
      <main className="flex-grow">
        {/* Hero Banner */}
        <section className="py-10 md:py-14 border-b border-stone-300 bg-gradient-to-b from-paper-100 to-paper-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono uppercase tracking-widest text-rose-800 font-bold mb-3">
              <Landmark className="w-4 h-4" aria-hidden="true" />
              <span>Primary Source Filing Index • MSRB EMMA</span>
              <span className="text-slate-400">•</span>
              <span className="text-slate-600">Captured {capturedDateDisplay}</span>
            </div>

            <h1 className="fluid-section-title font-serif font-bold text-slate-900 max-w-4xl">
              City of Quincy Bond &amp; Note Compendium (EMMA Filings)
            </h1>

            <p className="mt-3 text-base sm:text-lg text-slate-700 max-w-4xl">
              Browse all <strong>{QUINCY_EMMA_METADATA.total_issues} municipal bond and note series</strong>{' '}
              ({QUINCY_EMMA_METADATA.earliest_dated_year}–{QUINCY_EMMA_METADATA.latest_dated_year},
              maturing through {QUINCY_EMMA_METADATA.furthest_maturity_year}) listed under the City of
              Quincy’s General Government issuer profile on the Municipal Securities Rulemaking
              Board’s <strong>EMMA</strong> portal. Every item links directly to its original EMMA
              security listing and is classified into the debt buckets used in our{' '}
              <a
                href="/quincy-finances"
                className="font-semibold text-rose-800 underline underline-offset-2 hover:text-rose-950"
              >
                Quincy $1.8B Debt Investigation
              </a>
              .
            </p>

            {/* Interactive Bucket Summary Cards */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              <button
                type="button"
                onClick={() => {
                  setSelectedBucket('all');
                  setStatusMessage(`Showing all ${QUINCY_EMMA_METADATA.total_issues} issues`);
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
                  Total Listed Series
                </span>
                <span className="text-2xl font-serif font-bold mt-1 block">
                  {QUINCY_EMMA_METADATA.total_issues}
                </span>
                <span
                  className={`text-xs mt-1 block ${
                    selectedBucket === 'all' ? 'text-slate-200' : 'text-slate-600'
                  }`}
                >
                  {QUINCY_EMMA_METADATA.earliest_dated_year}–{QUINCY_EMMA_METADATA.latest_dated_year} issuances
                </span>
              </button>

              {(['short-term-ban', 'pob', 'dif', 'long-term-go'] as EmmaDebtBucket[]).map((bucket) => {
                const count = QUINCY_EMMA_METADATA.bucket_counts[bucket] || 0;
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
                          : `Filtered to ${meta.shortLabel}: ${count} series`
                      );
                    }}
                    className={`text-left p-4 rounded-xl border-2 transition-all ${
                      active
                        ? `${meta.cardAccentClass} border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]`
                        : 'bg-white border-stone-300 hover:border-slate-700'
                    }`}
                  >
                    <span className="text-[11px] font-mono uppercase tracking-wider text-slate-600 block">
                      {meta.shortLabel}
                    </span>
                    <span className="text-2xl font-serif font-bold text-slate-900 mt-1 block">
                      {count} {count === 1 ? 'series' : 'series'}
                    </span>
                    <span className="text-xs text-slate-600 mt-1 block line-clamp-2">
                      {meta.description}
                    </span>
                  </button>
                );
              })}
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
                <div className="md:col-span-5">
                  <label
                    htmlFor={searchInputId}
                    className="block text-xs font-mono uppercase tracking-wider font-bold text-slate-700 mb-1.5"
                  >
                    Search Series, Issue ID, or Keyword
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
                      placeholder="e.g., Anticipation, Pension, School, District, P2412896..."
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
                    <option value="2024-2026">2024–2026 (Recent &amp; BANs)</option>
                    <option value="2020-2023">2020–2023 (POB &amp; Low-Rate Era)</option>
                    <option value="2015-2019">2015–2019 (DIF &amp; Capital Expansion)</option>
                    <option value="2008-2014">2008–2014 (Legacy &amp; State Qualified)</option>
                  </select>
                </div>

                {/* Purpose / Sub-Category */}
                <div className="md:col-span-4">
                  <label
                    htmlFor={subCatSelectId}
                    className="block text-xs font-mono uppercase tracking-wider font-bold text-slate-700 mb-1.5"
                  >
                    Instrument Sub-Category
                  </label>
                  <select
                    id={subCatSelectId}
                    value={selectedSubCategory}
                    onChange={(e) => setSelectedSubCategory(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-paper-50 border border-stone-300 rounded-lg text-slate-900 focus:border-slate-900 focus:bg-white"
                  >
                    <option value="all">All Sub-Categories ({subCategories.length})</option>
                    {subCategories.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Status & Export Bar */}
              <div className="mt-4 pt-4 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-700">
                  <Filter className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                  <span>
                    Showing <strong>{filteredAndSortedIssues.length}</strong> of{' '}
                    <strong>{QUINCY_EMMA_METADATA.total_issues}</strong> series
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

            {/* EMMA Terms Tip */}
            <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-stone-100 border border-stone-300 text-xs text-slate-700">
              <Info className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                <strong>Tip when opening original EMMA links:</strong> Each{' '}
                <span className="font-mono text-[11px] bg-white px-1.5 py-0.5 rounded border border-stone-300">
                  View on EMMA ↗
                </span>{' '}
                button links directly to that bond series’ official MSRB page (including its Official
                Statement PDF, CUSIP-9 maturity schedule, and trade history). First-time visitors
                without an EMMA session cookie may be prompted once to click &ldquo;Accept&rdquo; on
                MSRB’s Terms of Use before landing on the series page.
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
                    City of Quincy MSRB EMMA Bond and Note Series Compendium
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
                          <ArrowUpDown className="w-3.5 h-3.5 shrink-0 sort-glyph" aria-hidden="true" />
                        </button>
                      </th>
                      <th
                        scope="col"
                        aria-sort={sortField === 'bucket' ? sortDir : undefined}
                        className="border-b border-slate-800 w-48"
                      >
                        <button
                          type="button"
                          aria-description="Sortable"
                          onClick={() => handleSort('bucket', 'Debt Bucket')}
                        >
                          <span>Debt Bucket</span>
                          <ArrowUpDown className="w-3.5 h-3.5 shrink-0 sort-glyph" aria-hidden="true" />
                        </button>
                      </th>
                      <th
                        scope="col"
                        aria-sort={sortField === 'dated_date' ? sortDir : undefined}
                        className="border-b border-slate-800 w-36"
                      >
                        <button
                          type="button"
                          aria-description="Sortable"
                          onClick={() => handleSort('dated_date', 'Dated Date')}
                        >
                          <span>Dated Date</span>
                          <ArrowUpDown className="w-3.5 h-3.5 shrink-0 sort-glyph" aria-hidden="true" />
                        </button>
                      </th>
                      <th
                        scope="col"
                        aria-sort={sortField === 'final_maturity_date' ? sortDir : undefined}
                        className="border-b border-slate-800 w-44"
                      >
                        <button
                          type="button"
                          aria-description="Sortable"
                          onClick={() => handleSort('final_maturity_date', 'Final Maturity')}
                        >
                          <span>Maturity Window</span>
                          <ArrowUpDown className="w-3.5 h-3.5 shrink-0 sort-glyph" aria-hidden="true" />
                        </button>
                      </th>
                      <th
                        scope="col"
                        aria-sort={sortField === 'tenor_years' ? sortDir : undefined}
                        className="border-b border-slate-800 w-28"
                      >
                        <button
                          type="button"
                          aria-description="Sortable"
                          onClick={() => handleSort('tenor_years', 'Tenor')}
                        >
                          <span>Tenor</span>
                          <ArrowUpDown className="w-3.5 h-3.5 shrink-0 sort-glyph" aria-hidden="true" />
                        </button>
                      </th>
                      <th scope="col" className="px-4 py-3 border-b border-slate-800 text-right w-44">
                        EMMA Listing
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
                        return (
                          <React.Fragment key={issue.issue_id}>
                            <tr className="hover:bg-paper-100/70 transition-colors align-top">
                              <td className="px-4 py-3.5">
                                <div className="flex items-start gap-2.5">
                                  <button
                                    type="button"
                                    onClick={() => toggleExpand(issue.issue_id)}
                                    aria-expanded={isExpanded}
                                    aria-label={`Toggle details for ${issue.series_description}`}
                                    className="mt-0.5 p-1 rounded hover:bg-stone-200 text-slate-600 shrink-0"
                                  >
                                    {isExpanded ? (
                                      <ChevronDown className="w-4 h-4" aria-hidden="true" />
                                    ) : (
                                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                                    )}
                                  </button>
                                  <div>
                                    <div className="font-semibold text-slate-900 leading-snug">
                                      {issue.series_description}
                                    </div>
                                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
                                      <span className="px-1.5 py-0.5 rounded bg-stone-100 text-slate-700 border border-stone-300">
                                        ID: {issue.issue_id.length > 12 ? `${issue.issue_id.slice(0, 10)}…` : issue.issue_id}
                                      </span>
                                      <span className="px-1.5 py-0.5 rounded bg-paper-100 text-slate-700 border border-stone-200">
                                        {issue.sub_category}
                                      </span>
                                      {issue.tax_status !== 'Tax-Exempt' && (
                                        <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 font-semibold">
                                          {issue.tax_status}
                                        </span>
                                      )}
                                      {issue.state_qualified && (
                                        <span className="px-1.5 py-0.5 rounded bg-teal-50 text-teal-900 border border-teal-200">
                                          State Qualified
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

                              <td className="px-4 py-3.5 font-mono text-xs text-slate-800 whitespace-nowrap">
                                <time dateTime={issue.dated_date}>
                                  {formatDisplayDate(issue.dated_date)}
                                </time>
                              </td>

                              <td className="px-4 py-3.5 font-mono text-xs text-slate-800">
                                <div className="font-semibold">{issue.maturity_range_display}</div>
                                <div className="text-[11px] text-slate-500 mt-0.5">
                                  Final:{' '}
                                  <time dateTime={issue.final_maturity_date}>
                                    {formatDisplayDate(issue.final_maturity_date)}
                                  </time>
                                </div>
                              </td>

                              <td className="px-4 py-3.5 font-mono text-xs text-slate-700 whitespace-nowrap">
                                {issue.tenor_years != null ? `${issue.tenor_years.toFixed(1)} yrs` : '—'}
                              </td>

                              <td className="px-4 py-3.5 text-right whitespace-nowrap">
                                <a
                                  href={issue.emma_issue_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold bg-slate-900 text-white hover:bg-rose-700 transition-colors"
                                >
                                  <span>View on EMMA</span>
                                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                                </a>
                              </td>
                            </tr>

                            {isExpanded && (
                              <tr className="bg-paper-100/80">
                                <td colSpan={6} className="px-6 py-4 border-t border-stone-200">
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                                    <div className="space-y-1.5">
                                      <span className="font-mono uppercase tracking-wider font-bold text-slate-500 block">
                                        Filing Identifiers
                                      </span>
                                      <div>
                                        <span className="text-slate-600">EMMA Issue ID: </span>
                                        <code className="font-mono font-semibold text-slate-900">
                                          {issue.issue_id}
                                        </code>
                                      </div>
                                      <div>
                                        <span className="text-slate-600">Tax Treatment: </span>
                                        <span className="font-medium text-slate-900">
                                          {issue.tax_status}
                                        </span>
                                      </div>
                                      <div>
                                        <span className="text-slate-600">Initial Par Amount: </span>
                                        <span className="font-mono font-medium text-slate-900">
                                          {formatCurrency(issue.par_amount)}
                                        </span>
                                      </div>
                                    </div>

                                    <div className="space-y-1.5">
                                      <span className="font-mono uppercase tracking-wider font-bold text-slate-500 block">
                                        Key Schedule Dates
                                      </span>
                                      <div>
                                        <span className="text-slate-600">Dated Date: </span>
                                        <time dateTime={issue.dated_date} className="font-mono text-slate-900">
                                          {formatDisplayDate(issue.dated_date)}
                                        </time>
                                      </div>
                                      <div>
                                        <span className="text-slate-600">First Maturity: </span>
                                        <time
                                          dateTime={issue.first_maturity_date}
                                          className="font-mono text-slate-900"
                                        >
                                          {formatDisplayDate(issue.first_maturity_date)}
                                        </time>
                                      </div>
                                      <div>
                                        <span className="text-slate-600">Final Maturity: </span>
                                        <time
                                          dateTime={issue.final_maturity_date}
                                          className="font-mono text-slate-900"
                                        >
                                          {formatDisplayDate(issue.final_maturity_date)}
                                        </time>
                                      </div>
                                    </div>

                                    <div className="space-y-2">
                                      <span className="font-mono uppercase tracking-wider font-bold text-slate-500 block">
                                        Compendium Notes &amp; Direct Link
                                      </span>
                                      <p className="text-slate-700">
                                        {issue.notes ||
                                          'Open the EMMA listing to inspect CUSIP-9 serial tranches, Official Statement PDF, and secondary market trades.'}
                                      </p>
                                      <div className="flex flex-wrap items-center gap-2 pt-1">
                                        <a
                                          href={issue.emma_issue_url}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white border border-stone-300 font-mono font-semibold text-slate-900 hover:border-slate-900"
                                        >
                                          <span>Open IssueView/Details</span>
                                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                        </a>
                                        <button
                                          type="button"
                                          onClick={() => handleCopyUrl(issue.issue_id, issue.emma_issue_url)}
                                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white border border-stone-300 font-mono text-slate-700 hover:border-slate-900"
                                        >
                                          {copiedId === issue.issue_id ? (
                                            <>
                                              <Check className="w-3 h-3 text-teal-700" aria-hidden="true" />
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
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })
                    )}
                  </tbody>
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
              Quincy Municipal Debt Compendium • Source Data: MSRB EMMA
            </p>
            <p className="text-slate-400 mt-1">
              Independent civic research on Darjix.com. Not investment, municipal, or legal advice.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-mono">
            <a href="/quincy-finances" className="text-amber-300 hover:underline">
              ← Quincy $1.8B Debt Explained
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
