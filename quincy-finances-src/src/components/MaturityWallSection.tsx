import React, { useState } from 'react';
import { QUINCY_MATURITY_SCHEDULE } from '../data/quincyFinancesData';
import { QUINCY_EMMA_METADATA } from '../data/quincyEmmaData';
import { calculateAnnualAmortizationM } from '../utils/financialCalculators';

export const MaturityWallSection: React.FC = () => {
  const [viewMode, setViewMode] = useState<'amortized-projection' | 'ban-cliff' | 'scheduled-only'>(
    'amortized-projection'
  );
  const [assumedRefiRate, setAssumedRefiRate] = useState<number>(4.35);

  const debt = QUINCY_EMMA_METADATA.official_debt_summary;
  const banTotalM = debt.short_term_bans_principal / 1_000_000;
  const noteInterestM = debt.short_term_bans_est_interest / 1_000_000;
  const annualBanTakeoutM = calculateAnnualAmortizationM(banTotalM, assumedRefiRate, 25);

  const scheduledPayments = QUINCY_MATURITY_SCHEDULE.map((row) => {
    const otherPrincipalM = (row.principal - row.pensionPrincipal) / 1_000_000;
    const pobM = row.pensionPrincipal / 1_000_000;
    const interestM = row.interest / 1_000_000;
    const bondedM = otherPrincipalM + pobM + interestM;
    let banOverlayM = 0;
    if (row.fiscalYear === 2028 && viewMode !== 'scheduled-only') {
      banOverlayM = noteInterestM;
      if (viewMode === 'ban-cliff') banOverlayM += banTotalM;
    }
    if (viewMode === 'amortized-projection' && row.fiscalYear >= 2028) {
      banOverlayM += annualBanTakeoutM;
    }
    return { ...row, otherPrincipalM, pobM, interestM, banOverlayM, totalBarM: bondedM + banOverlayM };
  });
  const resetYear = scheduledPayments.find((row) => row.fiscalYear === 2028)!;

  const maxScaleM = viewMode === 'ban-cliff' ? 700 : 180;
  const yAxisTicks = [1, 0.75, 0.5, 0.25, 0].map((frac) => Math.round(maxScaleM * frac));

  return (
    <div className="space-y-10">
      {/* Header */}
      <header className="space-y-3">
        <span className="text-xs font-mono uppercase tracking-widest text-rose-800 font-semibold block">
          Part 4 of 10 • When the Bills Come Due
        </span>
        <h1 className="fluid-section-title font-serif font-bold text-slate-900">
          The $562 Million “Balloon Payment” Coming Due in 2027
        </h1>
        <p className="text-base sm:text-lg text-slate-700 leading-relaxed">
          If you only look at Quincy’s regular long-term bonds, yearly payments seem to shrink
          slowly over time. That picture leaves out{' '}
          <strong className="text-rose-800">$562 million in short-term IOUs</strong> that all come
          due within 60 days—on <strong>August 13, 2027 ($361.8M)</strong> and{' '}
          <strong>October 12, 2027 ($200.2M)</strong>. Both dates fall in FY2028.
          The city can repay, renew or refinance these notes. The first chart models a
          25-year refinancing with payments starting in FY2028.
        </p>
      </header>

      {/* Mode Switcher */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'amortized-projection', label: '1. With 25-Yr Takeout' },
                { id: 'ban-cliff', label: '2. Raw 2027 Cliff' },
                { id: 'scheduled-only', label: '3. Hide Short-Term IOUs' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={viewMode === opt.id}
                onClick={() => setViewMode(opt.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors ${
                  viewMode === opt.id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-paper-50 text-slate-700 border-stone-200 hover:border-slate-400'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {viewMode === 'amortized-projection' && (
            <div className="flex items-center gap-3 bg-rose-50 px-3.5 py-2 rounded-xl border border-rose-200">
              <label htmlFor="quick-ban-rate" className="text-xs font-mono text-rose-950">
                Refinance Rate: <strong>{assumedRefiRate.toFixed(2)}%</strong>
              </label>
              <input
                id="quick-ban-rate"
                type="range"
                min={2.0}
                max={6.5}
                step={0.05}
                value={assumedRefiRate}
                onChange={(e) => setAssumedRefiRate(Number(e.target.value))}
                className="w-24 sm:w-28 cursor-pointer"
              />
            </div>
          )}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-4 text-xs text-slate-700">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-blue-600" />
            Other bond principal
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-amber-500" />
            Pension bond principal
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-teal-600" />
            Bond interest
          </span>
          {viewMode !== 'scheduled-only' && (
            <span className="inline-flex items-center gap-1.5 font-semibold text-rose-800">
              <span className="w-2.5 h-2.5 rounded-sm bg-rose-600" />
              {viewMode === 'ban-cliff'
                ? '2027 notes with interest ($591.5M)'
                : `Note interest + refinancing (+$${annualBanTakeoutM.toFixed(1)}M/yr)`}
            </span>
          )}
        </div>

        {/* Chart */}
        <div
          className="bg-paper-50 rounded-xl border border-stone-200 px-3 sm:px-4 pb-3 pt-2 overflow-x-auto"
          role="group"
          aria-label="Chart of Quincy's yearly loan payments from 2027 to 2052"
        >
          <div className="min-w-[740px] pt-7">
            <div className="flex items-stretch">
              <div
                aria-hidden="true"
                className="w-11 shrink-0 h-52 flex flex-col justify-between items-end pr-2 text-[10px] font-mono text-slate-500 select-none"
              >
                {yAxisTicks.map((tick) => (
                  <span
                    key={tick}
                    className="leading-none -translate-y-1/2 first:translate-y-0 last:translate-y-1/2"
                  >
                    ${tick}M
                  </span>
                ))}
              </div>

              <div className="flex-1 relative h-52">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex flex-col justify-between"
                >
                  {yAxisTicks.map((tick, i) => (
                    <div
                      key={tick}
                      className={`w-full ${
                        i === yAxisTicks.length - 1
                          ? 'border-b border-slate-300'
                          : 'border-t border-dashed border-stone-300/80'
                      }`}
                    />
                  ))}
                </div>

                <div className="relative z-10 flex items-end gap-1 sm:gap-1.5 h-full px-1">
                  {scheduledPayments.map((row, idx) => {
                    const { otherPrincipalM, pobM, interestM, banOverlayM, totalBarM } = row;
                    const totalHeightPct = Math.min(100, (totalBarM / maxScaleM) * 100);

                    const banPct = totalBarM > 0 ? (banOverlayM / totalBarM) * 100 : 0;
                    const interestPct = totalBarM > 0 ? (interestM / totalBarM) * 100 : 0;
                    const pobPct = totalBarM > 0 ? (pobM / totalBarM) * 100 : 0;
                    const corePct = totalBarM > 0 ? (otherPrincipalM / totalBarM) * 100 : 0;

                    const tooltipAlign =
                      idx <= 1
                        ? 'left-0'
                        : idx >= QUINCY_MATURITY_SCHEDULE.length - 2
                        ? 'right-0'
                        : 'left-1/2 -translate-x-1/2';

                    return (
                      <div
                        key={row.fiscalYear}
                        tabIndex={0}
                        role="img"
                        aria-label={`FY${row.fiscalYear}: $${totalBarM.toFixed(1)} million`}
                        className="flex-1 min-w-0 h-full flex flex-col justify-end items-center group relative"
                      >
                        <div
                          className={`opacity-0 group-hover:opacity-100 group-focus:opacity-100 pointer-events-none transition-opacity absolute -top-7 ${tooltipAlign} z-20 bg-slate-900 text-white text-[10px] font-mono px-2 py-0.5 rounded whitespace-nowrap`}
                        >
                          ’{String(row.fiscalYear).slice(2)}: ${totalBarM.toFixed(1)}M
                        </div>
                        <div
                          style={{ height: `${totalHeightPct}%` }}
                          className="w-full max-w-[28px] flex flex-col rounded-t overflow-hidden"
                        >
                          {banOverlayM > 0 && (
                            <div style={{ height: `${banPct}%` }} className="w-full bg-rose-600" />
                          )}
                          {interestM > 0 && (
                            <div style={{ height: `${interestPct}%` }} className="w-full bg-teal-600" />
                          )}
                          {pobM > 0 && (
                            <div style={{ height: `${pobPct}%` }} className="w-full bg-amber-500" />
                          )}
                          {otherPrincipalM > 0 && (
                            <div style={{ height: `${corePct}%` }} className="w-full bg-blue-600" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center mt-2">
              <div className="w-11 shrink-0" aria-hidden="true" />
              <div className="flex-1 flex gap-1 sm:gap-1.5 px-1">
                {QUINCY_MATURITY_SCHEDULE.map((row) => (
                  <span
                    key={row.fiscalYear}
                    className="flex-1 min-w-0 text-center text-[10px] font-mono text-slate-500"
                  >
                    ’{String(row.fiscalYear).slice(2)}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <p className="text-sm text-slate-600">
          Fiscal years include utility payments, so totals differ from General Fund spending.
          The two views with notes include $29.49M of interest due in FY2028.
          The city plans to finance downtown projects in stages after each note series’ tenth
          anniversary and to retire or refinance the other notes at maturity (September statement, p. 47).
          Scroll sideways and tap or focus a bar for its total.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="p-4 rounded-xl bg-rose-50/70 border border-rose-200">
            <span className="text-xs font-mono font-bold uppercase text-rose-900 block mb-1">
              1. The 2027 Reset
            </span>
            <p className="text-rose-950">
              The selected view shows <strong>${resetYear.totalBarM.toFixed(1)}M</strong> in FY2028.
              {viewMode === 'amortized-projection' &&
                ` This includes $${annualBanTakeoutM.toFixed(1)}M per year at ${assumedRefiRate.toFixed(2)}% through FY2052.`}
              {viewMode === 'ban-cliff' && ' This includes the full $562M of maturing principal.'}
              {viewMode === 'scheduled-only' && ' This excludes the temporary notes.'}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200">
            <span className="text-xs font-mono font-bold uppercase text-amber-900 block mb-1">
              2. Locked-In Until 2040
            </span>
            <p className="text-amber-950">
              Pension principal rises from $26.6M in FY2027 to $36.6M in FY2040.
              The teal segment includes interest on all bonds.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-paper-50 border border-stone-200">
            <span className="text-xs font-mono font-bold uppercase text-slate-700 block mb-1">
              3. Relief Doesn’t Come Until 2041
            </span>
            <p className="text-slate-700">
              Existing payments only drop sharply in 2041 when the pension loan finishes—and that’s
              before counting whatever new loans replace the $562M in 2027 IOUs.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
