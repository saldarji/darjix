import React from 'react';
import { US_TREASURY_BENCHMARKS } from '../data/quincyFinancesData';

export const NationalDebtComparisonSection: React.FC = () => {
  const macro = US_TREASURY_BENCHMARKS.usNationalDebtComparison;

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="space-y-3 max-w-3xl">
        <span className="text-xs font-mono uppercase tracking-widest text-rose-800 font-semibold block">
          Part 7 of 8 • Big Picture
        </span>
        <h1 className="fluid-section-title font-serif font-bold text-slate-900">
          Quincy vs. The $36 Trillion U.S. National Debt
        </h1>
        <p className="text-base sm:text-lg text-slate-700 leading-relaxed">
          You hear on the news every day that America’s national debt is out of control. Yet when
          you compare Quincy’s budget side-by-side with Washington’s, Quincy actually spends a{' '}
          <strong className="text-slate-900">bigger slice of its yearly budget</strong> on debt
          and relies more heavily on short-term IOUs than the U.S. government does.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 1: Budget Bite */}
        <section className="bg-white rounded-2xl border border-stone-200 p-6 space-y-5">
          <div>
            <span className="text-xs font-mono uppercase text-rose-800 font-semibold block">
              Comparison 1 • Budget Squeeze
            </span>
            <h2 className="text-xl font-serif font-bold text-slate-900 mt-1">
              Share of Yearly Budget Spent on Debt
            </h2>
          </div>

          <div className="space-y-4 font-mono text-xs">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-700">U.S. Government (Interest / Outlays)</span>
                <span className="font-bold text-slate-900">{macro.usInterestPctOfOutlays}%</span>
              </div>
              <div className="h-4 w-full bg-stone-200 rounded-full overflow-hidden">
                <div
                  style={{ width: `${(macro.usInterestPctOfOutlays / 26) * 100}%` }}
                  className="h-full bg-slate-600"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="text-rose-900 font-semibold">Quincy Today (FY2027 Budget)</span>
                <span className="font-bold text-rose-800">
                  {macro.quincyInterestAndPrincipalPctOfBudget}%
                </span>
              </div>
              <div className="h-4 w-full bg-stone-200 rounded-full overflow-hidden">
                <div
                  style={{
                    width: `${(macro.quincyInterestAndPrincipalPctOfBudget / 26) * 100}%`,
                  }}
                  className="h-full bg-rose-600"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="text-amber-900 font-semibold">
                  Quincy Once $562M IOUs Are Locked In
                </span>
                <span className="font-bold text-amber-900">
                  ~{macro.quincyUnfundedBanPlusDebtSchedulePct}%
                </span>
              </div>
              <div className="h-4 w-full bg-stone-200 rounded-full overflow-hidden">
                <div
                  style={{
                    width: `${(macro.quincyUnfundedBanPlusDebtSchedulePct / 26) * 100}%`,
                  }}
                  className="h-full bg-amber-500"
                />
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-500 pt-2 border-t border-stone-100 leading-relaxed">
            Note: Cities are required by law to pay down both principal and interest each year,
            while the federal government pays interest and rolls over principal.
          </p>
        </section>

        {/* Card 2: Short-Term Reliance + Printing Press */}
        <section className="bg-white rounded-2xl border border-stone-200 p-6 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <span className="text-xs font-mono uppercase text-rose-800 font-semibold block">
                Comparison 2 • Short-Term IOUs
              </span>
              <h2 className="text-xl font-serif font-bold text-slate-900 mt-1">
                Debt Coming Due Within ~1 Year
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="p-4 rounded-xl bg-paper-50 border border-stone-200">
                <span className="text-xs font-mono text-slate-500 block">U.S. T-Bills</span>
                <span className="text-3xl font-serif font-bold text-slate-900 mt-1 block">
                  {macro.usShortTermTBillSharePct}%
                </span>
              </div>
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200">
                <span className="text-xs font-mono text-rose-900 block">Quincy Short-Term IOUs</span>
                <span className="text-3xl font-serif font-bold text-rose-800 mt-1 block">
                  {macro.quincyShortTermBanSharePct}%
                </span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 text-white text-sm leading-relaxed">
            <strong className="text-amber-300 block mb-1">
              The Big Difference: Quincy Has No Printing Press
            </strong>
            The U.S. government can print dollars and run deficits. Quincy cannot—and under state
            law (Proposition 2½), it can only raise property taxes by 2.5% a year plus new
            construction. Any extra loan costs come straight out of city services or taxpayer bills.
          </div>
        </section>
      </div>
    </div>
  );
};
