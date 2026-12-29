import React, { useState } from 'react';
import { US_TREASURY_BENCHMARKS } from '../data/quincyFinancesData';
import {
  simulateBanRefinancing,
  simulateQuincyCenterDif,
  simulatePobArbitrage,
} from '../utils/financialCalculators';

type SimTab = 'rates' | 'downtown' | 'pension';

export const RiskSimulatorsSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SimTab>('rates');

  // Tab 1: Interest Rates
  const [selectedPresetId, setSelectedPresetId] = useState<string>('current-market');
  const [banRefiRate, setBanRefiRate] = useState<number>(4.35);
  const [amortizationYears, setAmortizationYears] = useState<number>(25);
  const [banPrincipalToBondM, setBanPrincipalToBondM] = useState<number>(562);

  // Tab 2: Downtown Growth
  const [difGrowthRate, setDifGrowthRate] = useState<number>(2.5);
  const [difOccupancyPct, setDifOccupancyPct] = useState<number>(88);
  const [difBondRate, setDifBondRate] = useState<number>(4.35);

  // Tab 3: Pension Stock Market Bet
  const [pobMarketReturn, setPobMarketReturn] = useState<number>(6.0);

  const banSim = simulateBanRefinancing(banPrincipalToBondM, banRefiRate, amortizationYears, 2.15);
  const difSim = simulateQuincyCenterDif(difGrowthRate, difBondRate, difOccupancyPct);
  const pobSim = simulatePobArbitrage(pobMarketReturn);

  // Display a difference that reconciles with the two displayed balances.
  const pensionDifferenceM = pobSim.endingFundBalanceM - pobSim.actuarialTargetBalanceM;

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="space-y-3">
        <span className="text-xs font-mono uppercase tracking-widest text-rose-800 font-semibold block">
          Part 6 of 10 • Interactive “What If?” Lab
        </span>
        <h1 className="fluid-section-title font-serif font-bold text-slate-900">
          Test Quincy’s Budget With 3 Simple Calculators
        </h1>
        <p className="text-base sm:text-lg text-slate-700 leading-relaxed">
          Because Quincy relies on renewing short-term loans, betting on downtown growth, and
          investing borrowed pension money in the stock market, future tax bills depend on forces
          the city doesn’t control. Pick a question below to see what happens.
        </p>
      </header>

      {/* Clean 3-Tab Switcher */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="What-if calculators">
        {(
          [
            { id: 'rates', label: '1. What if interest rates stay high?' },
            { id: 'downtown', label: '2. What if downtown growth slows?' },
            { id: 'pension', label: '3. What if pension investments miss?' },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium border transition-colors ${
                active
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-stone-200 hover:border-slate-400'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: INTEREST RATES */}
      {activeTab === 'rates' && (
        <section className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-8 space-y-6">
          <div>
            <h2 className="text-xl font-serif font-bold text-slate-900">
              1. What Happens When Quincy Locks In Its $562M of Short-Term IOUs?
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Compare annual payments with a 2.15% baseline for the same amount and term.
              These examples assume equal annual payments. Teacher equivalents use $92,000 per
              year including benefits. Household equivalents split the difference across 44,800 households.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {US_TREASURY_BENCHMARKS.presets.map((preset) => {
              const active = selectedPresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setSelectedPresetId(preset.id);
                    setBanRefiRate(preset.muniBondRefiRate);
                  }}
                  className={`p-3 rounded-xl border text-left transition-colors ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-paper-50 text-slate-800 border-stone-200 hover:border-slate-400'
                  }`}
                >
                  <span className="text-xs font-semibold block">{preset.label}</span>
                  <span
                    className={`text-xs font-mono mt-0.5 block ${
                      active ? 'text-amber-300' : 'text-slate-500'
                    }`}
                  >
                    {preset.muniBondRefiRate}% rate
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-paper-50 border border-stone-200 space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <label htmlFor="muni-refi-slider" className="font-semibold text-slate-700">
                  Interest Rate
                </label>
                <span className="font-bold text-rose-800">{banRefiRate.toFixed(2)}%</span>
              </div>
              <input
                id="muni-refi-slider"
                type="range"
                min={1.5}
                max={7.5}
                step={0.05}
                value={banRefiRate}
                onChange={(e) => {
                  setSelectedPresetId('custom');
                  setBanRefiRate(Number(e.target.value));
                }}
                className="w-full cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-slate-500">
                <span>1.5%</span>
                <span>4.35% example</span>
                <span>7.5%</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-paper-50 border border-stone-200 space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <label htmlFor="ban-principal-slider" className="font-semibold text-slate-700">
                  Amount Locked In
                </label>
                <span className="font-bold text-slate-900">${banPrincipalToBondM}M</span>
              </div>
              <input
                id="ban-principal-slider"
                type="range"
                min={200}
                max={562}
                step={1}
                value={banPrincipalToBondM}
                onChange={(e) => setBanPrincipalToBondM(Number(e.target.value))}
                className="w-full cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-slate-500">
                <span>$200M</span>
                <span>$562M (All IOUs)</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-600 font-medium">Loan Length:</span>
            {[15, 20, 25, 30].map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => setAmortizationYears(yr)}
                className={`px-3 py-1.5 rounded-lg font-mono font-semibold border ${
                  amortizationYears === yr
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-paper-50 text-slate-700 border-stone-200'
                }`}
              >
                {yr} yrs
              </button>
            ))}
          </div>

          {/* Plain-English Result */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-paper-50 border border-stone-200">
              <span className="text-xs font-mono text-slate-500 block">New Yearly Payment</span>
              <span className="text-2xl font-serif font-bold text-slate-900 mt-1 block">
                ${banSim.annualDebtServiceM.toFixed(1)}M/yr
              </span>
              <span className="text-xs text-rose-800 mt-1 block">
                {banSim.extraAnnualCostVs2021M === 0
                  ? 'Same as the 2.15% baseline'
                  : `$${Math.abs(banSim.extraAnnualCostVs2021M).toFixed(2)}M/yr ${banSim.extraAnnualCostVs2021M > 0 ? 'above' : 'below'} baseline`}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-paper-50 border border-stone-200">
              <span className="text-xs font-mono text-slate-500 block">Total Interest Over {amortizationYears} Yrs</span>
              <span className="text-2xl font-serif font-bold text-slate-900 mt-1 block">
                ${banSim.totalLifetimeInterestM.toFixed(0)}M
              </span>
              <span className="text-xs text-slate-600 mt-1 block">
                Total paid: ${banSim.totalLifetimePaymentsM.toFixed(0)}M
              </span>
            </div>

            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200">
              <span className="text-xs font-mono text-rose-900 block">{banSim.extraAnnualCostVs2021M < 0 ? 'Annual savings' : 'Annual extra cost'}</span>
              <span className="text-2xl font-serif font-bold text-rose-900 mt-1 block">
                {banSim.opportunityCosts.teachersEquivalent} teachers
              </span>
              <span className="text-xs text-rose-800 mt-1 block">
                or ${Math.round(Math.abs(banSim.extraCostPerHouseholdPerYear))}/yr per household
              </span>
            </div>
          </div>
        </section>
      )}

      {/* TAB 2: DOWNTOWN GROWTH */}
      {activeTab === 'downtown' && (
        <section className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-8 space-y-6">
          <div>
            <h2 className="text-xl font-serif font-bold text-slate-900">
              2. Will Downtown Quincy Center Pay for Its Own $355.5M Loans?
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Assume $12.5M in annual incremental taxes at 92% occupancy. Adjust for occupancy
              and compound growth for five years. Compare year five with level payments over 25
              years on all $355.5M, including $326.5M already in the first calculator.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-paper-50 border border-stone-200 space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <label htmlFor="dif-growth-slider" className="font-semibold text-slate-700">
                  Yearly Tax Growth
                </label>
                <span className="font-bold text-teal-800">{difGrowthRate.toFixed(1)}%/yr</span>
              </div>
              <input
                id="dif-growth-slider"
                type="range"
                min={0}
                max={8}
                step={0.1}
                value={difGrowthRate}
                onChange={(e) => setDifGrowthRate(Number(e.target.value))}
                className="w-full cursor-pointer"
              />
            </div>

            <div className="p-4 rounded-xl bg-paper-50 border border-stone-200 space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <label htmlFor="dif-occ-slider" className="font-semibold text-slate-700">
                  Building Occupancy
                </label>
                <span className="font-bold text-teal-800">{difOccupancyPct}%</span>
              </div>
              <input
                id="dif-occ-slider"
                type="range"
                min={65}
                max={98}
                step={1}
                value={difOccupancyPct}
                onChange={(e) => setDifOccupancyPct(Number(e.target.value))}
                className="w-full cursor-pointer"
              />
            </div>

            <div className="p-4 rounded-xl bg-paper-50 border border-stone-200 space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <label htmlFor="dif-rate-slider" className="font-semibold text-slate-700">
                  Downtown Loan Rate
                </label>
                <span className="font-bold text-teal-800">{difBondRate.toFixed(2)}%</span>
              </div>
              <input
                id="dif-rate-slider"
                type="range"
                min={1.5}
                max={7.5}
                step={0.05}
                value={difBondRate}
                onChange={(e) => setDifBondRate(Number(e.target.value))}
                className="w-full cursor-pointer"
              />
            </div>
          </div>

          <div
            className={`p-5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              difSim.isSelfFunding
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-rose-50 border-rose-200 text-rose-950'
            }`}
          >
            <div>
              <span className="text-sm font-bold block">
                {difSim.isSelfFunding
                  ? 'Year-five taxes cover modeled debt payments'
                  : 'Year-five gap requiring other funding'}
              </span>
              <span className="text-xs block mt-1">
                Yearly loan bill: <strong>${difSim.requiredAnnualDifDebtServiceM.toFixed(1)}M</strong>{' '}
                vs. year-five downtown taxes:{' '}
                <strong>${difSim.projectedAnnualIncrementalTaxRevenueM.toFixed(1)}M</strong>
                {!difSim.isSelfFunding &&
                  ` (~$${Math.round(difSim.annualSubsidyPerHousehold)}/yr per Quincy household)`}
              </span>
            </div>
            <span className="text-2xl font-mono font-bold shrink-0">
              {difSim.isSelfFunding ? '+' : '-'}$
              {Math.abs(difSim.annualSurplusOrShortfallM).toFixed(1)}M/yr
            </span>
          </div>
        </section>
      )}

      {/* TAB 3: PENSION BET */}
      {activeTab === 'pension' && (
        <section className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-8 space-y-6">
          <div>
            <h2 className="text-xl font-serif font-bold text-slate-900">
              3. Will the $475M Pension Stock-Market Bet Pay Off?
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Compare $475M invested from 2022 to 2040 with the 6.75% target. Both paths assume
              annual withdrawals of 5.2% of opening assets. The difference measures investment
              performance only. Actual pension funding also depends on contributions and benefits.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-paper-50 border border-stone-200 space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <label htmlFor="pob-return-slider" className="font-semibold text-slate-700">
                Average Yearly Pension Investment Return (2022–2040)
              </label>
              <span className="font-bold text-amber-900">{pobMarketReturn.toFixed(2)}%/yr</span>
            </div>
            <input
              id="pob-return-slider"
              type="range"
              min={3.0}
              max={9.0}
              step={0.05}
              value={pobMarketReturn}
              onChange={(e) => setPobMarketReturn(Number(e.target.value))}
              className="w-full cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-500">
              <span>3.0% (Slow)</span>
              <span>6.75% (City Target)</span>
              <span>9.0% (Boom)</span>
            </div>
          </div>

          <div
            className={`p-5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              pensionDifferenceM >= 0
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-rose-50 border-rose-200 text-rose-950'
            }`}
          >
            <div>
              <span className="text-sm font-bold block">
                {pensionDifferenceM >= 0
                  ? 'At or above target by 2040'
                  : 'Below the investment target in 2040'}
              </span>
              <span className="text-xs block mt-1">
                Modeled 2040 assets: <strong>${pobSim.endingFundBalanceM.toFixed(1)}M</strong> vs.
                target <strong>${pobSim.actuarialTargetBalanceM.toFixed(1)}M</strong> (while paying
                $37.2M/yr regardless).
              </span>
            </div>
            <span className="text-2xl font-mono font-bold shrink-0">
              {pensionDifferenceM >= 0 ? '+' : '-'}$
              {Math.abs(pensionDifferenceM).toFixed(1)}M
            </span>
          </div>
        </section>
      )}
    </div>
  );
};
