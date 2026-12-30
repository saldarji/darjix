import React from 'react';
import { simulateBanRefinancing } from '../utils/financialCalculators';
import { QUINCY_HEADLINE_METRICS as city, US_TREASURY_BENCHMARKS } from '../data/quincyFinancesData';

export const NationalDebtComparisonSection: React.FC = () => {
  const macro = US_TREASURY_BENCHMARKS.usNationalDebtComparison;

  const federalShare = 100 * macro.netInterestB / macro.outlaysB;
  const cityShare = 100 * city.fy2027TotalDebtServiceM / city.fy2027OperatingBudgetM;
  const modeledShare = simulateBanRefinancing(city.shortTermBansOutstandingM, 4.35, 25).newBudgetSharePct;

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="space-y-3">
        <span className="text-xs font-mono uppercase tracking-widest text-rose-800 font-semibold block">
          Part 8 of 10 • Big Picture
        </span>
        <h1 className="fluid-section-title font-serif font-bold text-slate-900">
          Quincy vs. The ${(macro.totalPublicDebtB / 1000).toFixed(1)} Trillion U.S. National Debt
        </h1>
        <p className="text-base sm:text-lg text-slate-700 leading-relaxed">
          Quincy budgets for both principal and interest. Federal spending counts net interest,
          while the City's Treasury generally refinances maturing principal. These percentages answer
          different questions and cannot rank the two governments’ debt burdens.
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
              What Each Budget Counts
            </h2>
          </div>

          <div className="space-y-4 font-mono text-xs">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-700">U.S. FY2026 net interest / outlays</span>
                <span className="font-bold text-slate-900">{federalShare.toFixed(1)}%</span>
              </div>
              <div className="h-4 w-full bg-stone-200 rounded-full overflow-hidden">
                <div
                  style={{ width: `${(federalShare / 26) * 100}%` }}
                  className="h-full bg-slate-600"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="text-rose-900 font-semibold">Quincy FY2027 principal + interest / General Fund budget</span>
                <span className="font-bold text-rose-800">
                  {cityShare.toFixed(1)}%
                </span>
              </div>
              <div className="h-4 w-full bg-stone-200 rounded-full overflow-hidden">
                <div
                  style={{
                    width: `${(cityShare / 26) * 100}%`,
                  }}
                  className="h-full bg-rose-600"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="text-amber-900 font-semibold">
                  Quincy refinancing scenario
                </span>
                <span className="font-bold text-amber-900">
                  ~{modeledShare.toFixed(1)}%
                </span>
              </div>
              <div className="h-4 w-full bg-stone-200 rounded-full overflow-hidden">
                <div
                  style={{
                    width: `${(modeledShare / 26) * 100}%`,
                  }}
                  className="h-full bg-amber-500"
                />
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-500 pt-2 border-t border-stone-100 leading-relaxed">
            The scenario replaces an assumed $16.5M in note costs with payments on $562M at
            4.35% for 25 years, holding the FY2027 budget constant. Federal figures come from the{' '}
            <a className="underline" href="https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v1/accounting/mts/mts_table_9?filter=record_date:eq:2026-09-30">September 2026 Treasury statement, table 9</a>.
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
                Short-Term Instruments as a Share of Debt
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="p-4 rounded-xl bg-paper-50 border border-stone-200">
                <span className="text-xs font-mono text-slate-500 block">U.S. bills / marketable debt</span>
                <span className="text-3xl font-serif font-bold text-slate-900 mt-1 block">
                  {(100 * macro.billsB / macro.marketableDebtB).toFixed(1)}%
                </span>
              </div>
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200">
                <span className="text-xs font-mono text-rose-900 block">Quincy notes / direct principal</span>
                <span className="text-3xl font-serif font-bold text-rose-800 mt-1 block">
                  {(100 * city.shortTermBansOutstandingM / city.directDebtPrincipalM).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 text-white text-sm leading-relaxed">
            <strong className="text-amber-300 block mb-1">
              What matures next?
            </strong>
            These shares count bills and notes by type. Longer bonds may also mature within a
            year. The U.S. share uses $7.12T in bills out of $31.83T in marketable debt.{' '}
            <a className="underline" href="https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v1/debt/mspd/mspd_table_1?filter=record_date:eq:2026-09-30">September 2026 Treasury debt statement, table 1</a>
          </div>
        </section>
      </div>
    </div>
  );
};
