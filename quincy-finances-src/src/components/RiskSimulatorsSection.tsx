import { QUINCY_EMMA_METADATA } from '../data/quincyEmmaData';
import React, { useState } from 'react';
import { US_TREASURY_BENCHMARKS } from '../data/quincyFinancesData';
import {
  simulateBanRefinancing,
  simulateQuincyCenterDif,
  simulatePobArbitrage,
} from '../utils/financialCalculators';

type SimTab = 'rates' | 'downtown' | 'pension';

function Comparison({ title, rows, children, pages }: {
  title: string;
  rows: [string, number][];
  children: React.ReactNode;
  pages: string;
}) {
  return (
    <div className="rounded-xl border border-stone-200 p-4 text-sm space-y-3">
      <h3 className="font-semibold">{title}</h3>
      <p>Each example changes one setting and keeps your other choices.</p>
      <dl aria-live="polite" className="divide-y divide-stone-200">
        {rows.map(([label, amount]) => (
          <div key={label} className="flex flex-wrap justify-between gap-2 py-2">
            <dt>{label}</dt>
            <dd className="font-semibold tabular-nums">
              {amount < 0 ? '−' : ''}${Math.abs(amount).toFixed(2)} million
            </dd>
          </div>
        ))}
      </dl>
      <details className="text-slate-700">
        <summary className="cursor-pointer font-semibold">Where do these numbers come from?</summary>
        <div className="mt-2 space-y-2">
          {children}
          <a className="inline-block text-rose-800 underline"
            href={QUINCY_EMMA_METADATA.official_debt_summary.source_pdf_url}>
            Quincy’s September 2026 borrowing report ({pages}, PDF)
          </a>
        </div>
      </details>
    </div>
  );
}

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

  // Keep examples within the ranges readers can try on the sliders.
  const otherRate = banRefiRate <= 6.5 ? banRefiRate + 1 : banRefiRate - 1;
  const otherAmount = banPrincipalToBondM >= 300 ? banPrincipalToBondM - 100 : banPrincipalToBondM + 100;
  const otherTerm = amortizationYears === 30 ? 25 : amortizationYears + 5;
  const otherDowntownRate = difBondRate <= 6.5 ? difBondRate + 1 : difBondRate - 1;
  const otherGrowth = difGrowthRate >= 1 ? difGrowthRate - 1 : difGrowthRate + 1;
  const otherOccupancy = difOccupancyPct >= 70 ? difOccupancyPct - 5 : difOccupancyPct + 5;
  const otherReturn = pobMarketReturn >= 4 ? pobMarketReturn - 1 : pobMarketReturn + 1;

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
          Try a different interest rate, change how fast downtown grows, or see what a
          lower yearly return could mean for pension savings. These are examples.
          They don’t predict your tax bill. M means million.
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
              1. What Would a Longer Loan Cost Quincy?
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Quincy has about $562 million in short-term loans. Pick how much to borrow again
              and how long to take to repay it. Compare the yearly cost with borrowing the
              same amount for the same time at 2.15%.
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
                  ? 'Same as at 2.15%'
                  : `$${Math.abs(banSim.extraAnnualCostVs2021M).toFixed(2)}M/yr ${banSim.extraAnnualCostVs2021M > 0 ? 'above' : 'below'} the 2.15% payment`}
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
          <Comparison title="How would the yearly payment change?" pages="page 44"
            rows={[
              ['Your settings', banSim.annualDebtServiceM],
              [`At ${otherRate.toFixed(2)}% interest`,
                simulateBanRefinancing(banPrincipalToBondM, otherRate, amortizationYears).annualDebtServiceM],
              [`Borrowing $${otherAmount} million`,
                simulateBanRefinancing(otherAmount, banRefiRate, amortizationYears).annualDebtServiceM],
              [`Paid over ${otherTerm} years`,
                simulateBanRefinancing(banPrincipalToBondM, banRefiRate, otherTerm).annualDebtServiceM],
            ]}>
            <p>Quincy reported $562 million in short-term loans. The guide uses example
              rates, including 2.15% for comparison, and equal payments once a year.
              A longer loan spreads payments out but adds interest.</p>
            <p>To put the yearly difference in perspective, we assume $92,000 for a teacher’s
              pay and benefits or divide the difference evenly among 44,800 households.
              These are rough examples. Each household’s tax bill depends on its property.</p>
          </Comparison>
        </section>
      )}

      {/* TAB 2: DOWNTOWN GROWTH */}
      {activeTab === 'downtown' && (
        <section className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-8 space-y-6">
          <div>
            <h2 className="text-xl font-serif font-bold text-slate-900">
              2. Could New Downtown Taxes Cover the Loans?
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              We compare extra downtown tax money in year five with one year of payments on
              $355.5 million in loans. This includes $326.5 million already counted in the
              first example. A minus sign shows how much the city would need from other sources.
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
                  Share of space rented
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
                  ? 'Year-five taxes cover the loan payment'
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
          <Comparison title="How much would be left or missing in year five?" pages="page 44"
            rows={[
              ['Your settings', difSim.annualSurplusOrShortfallM],
              [`At ${otherDowntownRate.toFixed(2)}% interest`,
                simulateQuincyCenterDif(difGrowthRate, otherDowntownRate, difOccupancyPct).annualSurplusOrShortfallM],
              [`If taxes grow ${otherGrowth.toFixed(1)}% a year`,
                simulateQuincyCenterDif(otherGrowth, difBondRate, difOccupancyPct).annualSurplusOrShortfallM],
              [`If ${otherOccupancy}% of space is rented`,
                simulateQuincyCenterDif(difGrowthRate, difBondRate, otherOccupancy).annualSurplusOrShortfallM],
            ]}>
            <p>Quincy reports $326.5 million in short-term downtown loans and about $29 million
              in longer loans. We assume equal yearly payments over 25 years on the combined amount.</p>
            <p>For this example we start with $12.5 million in extra annual taxes when 92% of
              space is rented. We scale that amount with the share rented, then apply your growth
              rate each year for five years. These starting values are estimates chosen for
              the guide. We divide any gap by 44,800 households to show its size.</p>
          </Comparison>
        </section>
      )}

      {/* TAB 3: PENSION BET */}
      {activeTab === 'pension' && (
        <section className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-8 space-y-6">
          <div>
            <h2 className="text-xl font-serif font-bold text-slate-900">
              3. How Much Could Quincy’s Pension Savings Grow?
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Compare 18 years of investment growth with the city’s 6.75% yearly target.
              This example follows the borrowed money alone. The whole pension fund also
              takes in contributions and pays retirees.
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
              <span>3.0%</span>
              <span>6.75% (City Target)</span>
              <span>9.0%</span>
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
                Savings in 2040: <strong>${pobSim.endingFundBalanceM.toFixed(1)}M</strong> vs.
                target <strong>${pobSim.actuarialTargetBalanceM.toFixed(1)}M</strong>.
              </span>
            </div>
            <span className="text-2xl font-mono font-bold shrink-0">
              {pensionDifferenceM >= 0 ? '+' : '-'}$
              {Math.abs(pensionDifferenceM).toFixed(1)}M
            </span>
          </div>
          <Comparison title="How much could be in the account in 2040?" pages="pages 50–51"
            rows={[
              ['Your settings', pobSim.endingFundBalanceM],
              [`At ${otherReturn.toFixed(2)}% yearly growth`, simulatePobArbitrage(otherReturn).endingFundBalanceM],
              [`At ${pobMarketReturn === 9 ? '8.50' : '9.00'}% yearly growth`,
                simulatePobArbitrage(pobMarketReturn === 9 ? 8.5 : 9).endingFundBalanceM],
            ]}>
            <p>Quincy borrowed $475 million and used about $472.6 million for pensions.
              The city’s pension estimate assumes investments earn 6.75% a year.</p>
            <p>For simplicity we start with the full $475 million in 2022. Each year we add
              investment earnings and take out 5.2% of the starting balance for that year.
              The guide uses this example withdrawal rate for every row. Actual withdrawals
              and investment returns vary.</p>
          </Comparison>
        </section>
      )}
    </div>
  );
};
