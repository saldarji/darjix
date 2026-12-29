import React, { useState } from 'react';
import { PEER_CITIES_COMPARISON } from '../data/quincyFinancesData';

type MetricKey =
  | 'debtServicePctOfBudget'
  | 'debtPerCapita'
  | 'shortTermBanExposureM'
  | 'freeCashAndStabilizationM';

export const PeerComparisonSection: React.FC = () => {
  const [activeMetric, setActiveMetric] = useState<MetricKey>('debtServicePctOfBudget');

  const metricConfig: Record<
    MetricKey,
    {
      label: string;
      explanation: string;
      format: (v: number) => string;
      maxVal: number;
      higherIsRiskier: boolean;
    }
  > = {
    debtServicePctOfBudget: {
      label: 'Share of Budget Going to Debt',
      explanation:
        'In this sample, Quincy spends 19.2%—more than double Cambridge and ~7x Lynn or New Bedford.',
      format: (v) => `${v.toFixed(1)}%`,
      maxVal: 22,
      higherIsRiskier: true,
    },
    debtPerCapita: {
      label: 'Debt Per Resident',
      explanation:
        'Total city debt divided by population. Even compared to similar-sized cities like Lynn and New Bedford (~102,000 residents), Quincy owes 8x to 14x more per person.',
      format: (v) => `$${v.toLocaleString()}`,
      maxVal: 16500,
      higherIsRiskier: true,
    },
    shortTermBanExposureM: {
      label: 'Short-Term IOUs Due Soon',
      explanation:
        'Temporary 1-year loans that haven’t been locked into fixed-rate mortgages yet. Quincy’s $562M in short-term IOUs dwarfs every other city in this comparison.',
      format: (v) => `$${v.toFixed(0)}M`,
      maxVal: 600,
      higherIsRiskier: true,
    },
    freeCashAndStabilizationM: {
      label: 'Rainy-Day Savings',
      explanation:
        'Unrestricted emergency savings ("Free Cash" + General Stabilization) to cushion surprises without raising taxes or cutting services.',
      format: (v) => `$${v.toFixed(1)}M`,
      maxVal: 320,
      higherIsRiskier: false,
    },
  };

  const current = metricConfig[activeMetric];

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="space-y-3">
        <span className="text-xs font-mono uppercase tracking-widest text-rose-800 font-semibold block">
          Part 7 of 10 • How Quincy Compares
        </span>
        <h1 className="fluid-section-title font-serif font-bold text-slate-900">
          Do Other Massachusetts Cities Borrow Like This?
        </h1>
        <p className="text-base sm:text-lg text-slate-700 leading-relaxed">
          To see if Quincy’s debt is normal, we compared it to 7 other Massachusetts cities—both
          nearby Greater Boston neighbors (<strong>Cambridge, Somerville, Medford</strong>) and
          other Massachusetts cities (<strong>Brockton, Lynn, Springfield, New Bedford</strong>).
          Treat these figures as approximate. Fiscal years, funds and reporting dates may
          differ. Per-resident amounts use principal and budget shares use annual payments.
        </p>
      </header>

      {/* Metric Picker */}
      <div className="flex flex-wrap gap-2">
        {(Object.keys(metricConfig) as MetricKey[]).map((key) => {
          const active = activeMetric === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setActiveMetric(key)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border transition-colors ${
                active
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-stone-200 hover:border-slate-400'
              }`}
            >
              {metricConfig[key].label}
            </button>
          );
        })}
      </div>

      {/* Comparison Bars */}
      <section className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-7 space-y-5">
        <div>
          <h2 className="text-lg font-serif font-bold text-slate-900">{current.label}</h2>
          <p className="text-sm text-slate-600 mt-1">{current.explanation}</p>
        </div>

        <div className="space-y-3">
          {PEER_CITIES_COMPARISON.map((peer) => {
            const val = peer[activeMetric];
            const widthPct =
              val === 0 ? 0 : Math.min(100, Math.max(3, (val / current.maxVal) * 100));
            const isQuincy = peer.city === 'Quincy';
            const barColor = isQuincy
              ? current.higherIsRiskier
                ? 'bg-rose-600'
                : 'bg-amber-500'
              : current.higherIsRiskier
              ? 'bg-slate-600'
              : 'bg-teal-600';

            return (
              <div
                key={peer.city}
                className={`p-3.5 sm:p-4 rounded-xl border ${
                  isQuincy ? 'bg-rose-50/70 border-rose-200' : 'bg-paper-50 border-stone-200'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2 mb-2">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="font-serif font-bold text-base text-slate-900">
                      {peer.city}
                    </span>
                    <span className="text-xs text-slate-500">
                      {(peer.population / 1000).toFixed(0)}k people • {peer.bondRating}
                    </span>
                  </div>
                  <span
                    className={`font-mono font-bold text-lg ${
                      isQuincy ? 'text-rose-800' : 'text-slate-900'
                    }`}
                  >
                    {current.format(val)}
                  </span>
                </div>

                <div className="h-3 w-full bg-stone-200 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${widthPct}%` }}
                    className={`h-full ${barColor} transition-all duration-300`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Expandable Full Numbers Table for Researchers */}
      <details className="methodology-drawer bg-white rounded-2xl border border-stone-200 p-4 sm:p-5">
        <summary className="cursor-pointer text-xs sm:text-sm font-semibold text-slate-800">
          View Full 8-City Comparison Numbers
        </summary>
        <p className="mt-3 text-xs text-slate-600 sm:hidden">Swipe sideways for more columns.</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-stone-300 font-mono uppercase text-slate-500">
                <th className="py-2 pr-3">City</th>
                <th className="py-2 px-3 text-right">Budget</th>
                <th className="py-2 px-3 text-right">Total Debt</th>
                <th className="py-2 px-3 text-right">Short-Term IOUs</th>
                <th className="py-2 px-3 text-right">Debt / Person</th>
                <th className="py-2 px-3 text-right">Debt % Budget</th>
                <th className="py-2 pl-3 text-right">Savings</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 font-mono">
              {PEER_CITIES_COMPARISON.map((p) => (
                <tr key={p.city} className={p.city === 'Quincy' ? 'bg-rose-50/70 font-bold' : ''}>
                  <td className="py-2 pr-3 font-sans font-semibold text-slate-900">{p.city}</td>
                  <td className="py-2 px-3 text-right">${p.operatingBudgetM.toFixed(0)}M</td>
                  <td className="py-2 px-3 text-right">${p.totalDirectAndShortTermDebtM.toFixed(0)}M</td>
                  <td className="py-2 px-3 text-right">${p.shortTermBanExposureM.toFixed(0)}M</td>
                  <td className="py-2 px-3 text-right">${p.debtPerCapita.toLocaleString()}</td>
                  <td className="py-2 px-3 text-right">{p.debtServicePctOfBudget.toFixed(1)}%</td>
                  <td className="py-2 pl-3 text-right">${p.freeCashAndStabilizationM.toFixed(1)}M</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
};
