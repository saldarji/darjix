import React, { useState } from 'react';
import {
  PROP_25_LEVY_HISTORY,
  QUINCY_HEADLINE_METRICS,
} from '../data/quincyFinancesData';
import { AlertTriangle, ArrowLeft, Calculator } from 'lucide-react';

interface LevyLimitSectionProps {
  onBackToGuide?: () => void;
}

export const LevyLimitSection: React.FC<LevyLimitSectionProps> = ({ onBackToGuide }) => {
  const [householdTaxInput, setHouseholdTaxInput] = useState<number>(
    QUINCY_HEADLINE_METRICS.averageSingleFamilyTaxBill
  );
  const [extraLevyM, setExtraLevyM] = useState<number>(24.05);

  const fy26LevyM = 334.84;
  const pctIncrease = (extraLevyM / fy26LevyM) * 100;
  const extraAnnualBill = Math.round(householdTaxInput * (pctIncrease / 100));
  const extraMonthlyBill = Math.round(extraAnnualBill / 12);
  const newEstimatedBill = householdTaxInput + extraAnnualBill;

  const maxChartM = 430;

  return (
    <div className="space-y-10">
      {/* Preview Banner */}
      <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-xs sm:text-sm text-amber-950">
            <strong>Preview Draft:</strong> This page is staged at{' '}
            <code className="font-mono text-xs bg-amber-100 px-1.5 py-0.5 rounded">
              #/preview-tax-cap
            </code>{' '}
            and is not yet linked in the main guide navigation.
          </p>
        </div>
        {onBackToGuide && (
          <button
            type="button"
            onClick={onBackToGuide}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900 hover:underline shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Guide</span>
          </button>
        )}
      </div>

      {/* Header */}
      <header className="space-y-3">
        <span className="text-xs font-mono uppercase tracking-widest text-rose-800 font-semibold block">
          Preview • Taxes &amp; Prop 2½
        </span>
        <h1 className="fluid-section-title font-serif font-bold text-slate-900">
          The Tax Cap, Levy Limit &amp; Why FY28–FY29 Matters
        </h1>
        <p className="text-base sm:text-lg text-slate-700 leading-relaxed">
          When a city faces big loan bills—like Quincy’s{' '}
          <strong className="text-slate-900">$562M short-term IOU cliff in 2027</strong>—the
          natural question is: <em>“Can’t the city just raise property taxes to pay for it?”</em>{' '}
          In Massachusetts, Proposition 2½ puts a strict speed limit on how fast property taxes
          can grow. Quincy has been burning through its spare taxing room fast, and by{' '}
          <strong className="text-rose-800">FY28 or FY29</strong>, that cushion is projected to
          hit zero.
        </p>
      </header>

      {/* 3-Card Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-stone-200">
          <span className="text-xs font-mono uppercase tracking-wider text-slate-500 block">
            FY26 Actual Tax Levy
          </span>
          <span className="text-3xl font-serif font-bold text-slate-900 mt-1 block">$334.8M</span>
          <p className="text-xs text-slate-600 mt-1">
            Up <strong>+$70.5M</strong> (+26.7%) in just 3 years since FY23.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-rose-200">
          <span className="text-xs font-mono uppercase tracking-wider text-rose-800 block">
            FY26 Annual Levy Limit
          </span>
          <span className="text-3xl font-serif font-bold text-rose-800 mt-1 block">$358.9M</span>
          <p className="text-xs text-slate-600 mt-1">
            Leaves <strong>$24.05M</strong> of unused cushion—mostly slated to balance FY27.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-stone-200">
          <span className="text-xs font-mono uppercase tracking-wider text-slate-500 block">
            FY26 Levy Ceiling (2.5% of Value)
          </span>
          <span className="text-3xl font-serif font-bold text-slate-900 mt-1 block">$622.7M</span>
          <p className="text-xs text-slate-600 mt-1">
            Distant guardrail ($287.9M away). The <strong>Levy Limit</strong> is the real wall.
          </p>
        </div>
      </div>

      {/* Levy Limit vs. Levy Ceiling Explainer */}
      <section className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-serif font-bold text-slate-900">
          Levy Limit vs. Levy Ceiling: What’s the Difference?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-paper-50 border border-stone-200 space-y-1.5">
            <h3 className="text-sm font-semibold text-slate-900">
              1. The Levy Ceiling ($622.7M) — The Guardrail
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">
              Total property taxes can never exceed <strong>2.5% of all taxable property value</strong>{' '}
              in the city. Because Quincy’s real estate values are high, Quincy is nowhere near this
              ceiling ($287.9M below it).
            </p>
          </div>
          <div className="p-4 rounded-xl bg-rose-50/70 border border-rose-200 space-y-1.5">
            <h3 className="text-sm font-semibold text-rose-950">
              2. The Annual Levy Limit ($358.9M) — The Speed Limit
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">
              Each year, the city’s tax limit can only grow by <strong>2.5%</strong> over last
              year’s limit, plus taxes from <strong>new construction</strong> (~$15M/yr total).{' '}
              <strong>This is the wall Quincy is about to hit.</strong>
            </p>
          </div>
        </div>
        <p className="text-xs text-slate-500">
          Important: Per the September 2026 Official Statement (p. 24),{' '}
          <strong>100% of Quincy’s existing debt is inside Proposition 2½</strong>—meaning every
          loan payment comes out of this same capped tax pool alongside schools, police, and fire.
        </p>
      </section>

      {/* Shrinking Cushion Chart */}
      <section className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <h2 className="text-xl font-serif font-bold text-slate-900">
            The Shrinking Tax Cushion (FY22–FY29 Projected)
          </h2>
          <p className="text-sm text-slate-600">
            In FY23, Quincy taxed <strong>$49.1M</strong> below its Levy Limit. By FY26, that
            cushion fell to <strong>$24.05M</strong>—and the city’s own bond filing expects to use
            most or all of it in FY27, leaving virtually zero room by FY28.
          </p>
        </div>

        <div className="space-y-3">
          {PROP_25_LEVY_HISTORY.map((row) => {
            const levyPct = (row.taxLevyM / maxChartM) * 100;
            const limitPct = (row.maxLevyLimitM / maxChartM) * 100;
            return (
              <div key={row.fiscalYear} className="space-y-1">
                <div className="flex items-baseline justify-between text-xs">
                  <span
                    className={`font-mono font-semibold ${
                      row.isProjected ? 'text-slate-500' : 'text-slate-900'
                    }`}
                  >
                    {row.fiscalYear}
                  </span>
                  <div className="flex items-center gap-3 font-mono">
                    <span className="text-slate-700">
                      Levy: <strong>${row.taxLevyM.toFixed(1)}M</strong>
                    </span>
                    <span className="text-slate-500">
                      Limit: ${row.maxLevyLimitM.toFixed(1)}M
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded font-semibold ${
                        row.unusedCapacityM === 0
                          ? 'bg-rose-100 text-rose-900'
                          : row.unusedCapacityM < 25
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-teal-50 text-teal-900'
                      }`}
                    >
                      {row.unusedCapacityM === 0
                        ? '$0 cushion'
                        : `$${row.unusedCapacityM.toFixed(1)}M left`}
                    </span>
                  </div>
                </div>
                <div className="relative h-5 bg-stone-100 rounded-md overflow-hidden">
                  {/* Max Levy Limit Bar */}
                  <div
                    className={`absolute inset-y-0 left-0 rounded-md ${
                      row.isProjected ? 'bg-stone-300/70' : 'bg-stone-300'
                    }`}
                    style={{ width: `${limitPct}%` }}
                  />
                  {/* Actual Tax Levy Bar */}
                  <div
                    className={`absolute inset-y-0 left-0 rounded-md transition-all ${
                      row.unusedCapacityM === 0
                        ? 'bg-rose-700'
                        : row.isProjected
                          ? 'bg-slate-600'
                          : 'bg-slate-900'
                    }`}
                    style={{ width: `${levyPct}%` }}
                  />
                </div>
                {row.note && <p className="text-[11px] text-slate-500">{row.note}</p>}
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive Homeowner Impact Estimator */}
      <section className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <h2 className="text-xl font-serif font-bold text-slate-900">
            What Would Raising the Levy Cost Your Home?
          </h2>
          <p className="text-sm text-slate-600">
            Set your current yearly property tax bill, then test how much it would rise if Quincy
            uses its remaining $24.05M cushion—or if voters later approve a Prop 2½ override or
            debt exclusion.
          </p>
        </div>

        {/* Part 1-style Current Property Tax Bill Slider */}
        <div className="bg-paper-50 p-4 sm:p-5 rounded-xl border border-stone-200 space-y-2.5">
          <div className="flex flex-wrap justify-between items-baseline gap-2">
            <label
              htmlFor="levy-tax-bill-slider"
              className="text-xs font-mono uppercase tracking-wider font-semibold text-slate-700 inline-flex items-center gap-1.5"
            >
              <Calculator className="w-3.5 h-3.5 text-rose-700" aria-hidden="true" />
              <span>Your Annual Property Tax Bill</span>
            </label>
            <span className="text-xl font-mono font-bold text-slate-900">
              ${householdTaxInput.toLocaleString()}/yr
            </span>
          </div>
          <input
            id="levy-tax-bill-slider"
            type="range"
            min={3000}
            max={15000}
            step={100}
            value={householdTaxInput}
            onChange={(e) => setHouseholdTaxInput(Number(e.target.value))}
            className="w-full cursor-pointer"
          />
          <div className="flex justify-between text-[11px] font-mono text-slate-500">
            <span>$3,000 (Condo)</span>
            <span>$6,950 (Avg Home)</span>
            <span>$15,000</span>
          </div>
        </div>

        <div className="space-y-3">
          <span className="text-xs font-mono uppercase tracking-wider font-semibold text-slate-700 block">
            Choose a Citywide Levy Increase Scenario
          </span>
          <div className="flex flex-wrap gap-2">
            {[
              { label: '$15M (Normal ~1 yr cap growth)', value: 15 },
              { label: '$24.05M (Remaining FY26 cushion)', value: 24.05 },
              { label: '$35M (Mid-size override)', value: 35 },
              { label: '$50M (Large override / exclusion)', value: 50 },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setExtraLevyM(preset.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  Math.abs(extraLevyM - preset.value) < 0.01
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-paper-50 text-slate-700 border-stone-200 hover:border-slate-400'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="space-y-2 pt-1">
            <div className="flex justify-between text-xs font-mono text-slate-600">
              <span>Additional Citywide Tax Levy Raised</span>
              <span className="font-bold text-slate-900">${extraLevyM.toFixed(1)}M</span>
            </div>
            <input
              type="range"
              min={5}
              max={60}
              step={0.5}
              value={extraLevyM}
              onChange={(e) => setExtraLevyM(Number(e.target.value))}
              aria-label="Additional tax levy raised in millions"
              className="w-full cursor-pointer accent-rose-700"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-xl bg-paper-50 border border-stone-200">
            <span className="text-xs font-mono text-slate-500 block">Citywide Levy Increase</span>
            <span className="text-2xl font-serif font-bold text-slate-900 mt-1 block">
              +{pctIncrease.toFixed(1)}%
            </span>
          </div>
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200">
            <span className="text-xs font-mono text-rose-900 block">
              Added to Your Tax Bill
            </span>
            <span className="text-2xl font-serif font-bold text-rose-900 mt-1 block">
              +${extraAnnualBill.toLocaleString()}/yr
            </span>
            <span className="text-xs text-rose-800">(~+${extraMonthlyBill}/month)</span>
          </div>
          <div className="p-4 rounded-xl bg-paper-50 border border-stone-200">
            <span className="text-xs font-mono text-slate-500 block">
              Your Estimated New Bill
            </span>
            <span className="text-2xl font-serif font-bold text-slate-900 mt-1 block">
              ${newEstimatedBill.toLocaleString()}/yr
            </span>
          </div>
        </div>
        <p className="text-[11px] text-slate-500">
          Illustrative estimate assuming your property’s share of Quincy’s total tax levy stays
          proportional to FY26 ($334.84M total levy).
        </p>
      </section>

      {/* Three Paths Comparison */}
      <section className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-serif font-bold text-slate-900">
          Three Ways Cities Handle Hitting the Limit
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-paper-50 border border-stone-200 space-y-1.5">
            <span className="text-[11px] font-mono uppercase text-slate-500 block">
              No Ballot Vote
            </span>
            <h3 className="text-sm font-semibold text-slate-900">1. Stay Inside the Cap</h3>
            <p className="text-xs text-slate-700 leading-relaxed">
              Taxes rise no more than 2.5% + new growth (~$15M/yr). If debt payments jump faster,
              schools, fire, police, and city services must be cut to balance the budget.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-paper-50 border border-stone-200 space-y-1.5">
            <span className="text-[11px] font-mono uppercase text-rose-800 block">
              Majority Voter Approval
            </span>
            <h3 className="text-sm font-semibold text-slate-900">2. Prop 2½ Override</h3>
            <p className="text-xs text-slate-700 leading-relaxed">
              <strong>Permanent</strong> increase to the city’s annual Levy Limit. Used to fund
              ongoing operating budgets (like teacher salaries or city services) above the 2.5% cap.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-paper-50 border border-stone-200 space-y-1.5">
            <span className="text-[11px] font-mono uppercase text-teal-800 block">
              Majority Voter Approval
            </span>
            <h3 className="text-sm font-semibold text-slate-900">3. Debt Exclusion</h3>
            <p className="text-xs text-slate-700 leading-relaxed">
              <strong>Temporary</strong> tax increase solely to pay off one specific building
              project (like a new school). Once that loan is paid off, the extra tax disappears.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
