import React, { useState } from 'react';
import { QUINCY_HEADLINE_METRICS } from '../data/quincyFinancesData';
import { Calculator } from 'lucide-react';

export const HeroReceiptSection: React.FC = () => {
  const [householdTaxInput, setHouseholdTaxInput] = useState<number>(
    QUINCY_HEADLINE_METRICS.averageSingleFamilyTaxBill
  );

  const debtSharePct =
    (QUINCY_HEADLINE_METRICS.fy2027TotalDebtServiceM /
      QUINCY_HEADLINE_METRICS.fy2027OperatingBudgetM) *
    100;

  const pobSharePct =
    (QUINCY_HEADLINE_METRICS.annualPobDebtServiceM /
      QUINCY_HEADLINE_METRICS.fy2027OperatingBudgetM) *
    100;
  const nonPobDebtSharePct = debtSharePct - pobSharePct;
  const servicesSharePct = 100 - debtSharePct;

  const userTaxGoingToDebt = Math.round(householdTaxInput * (debtSharePct / 100));
  const userTaxGoingToPob = Math.round(householdTaxInput * (pobSharePct / 100));
  const userTaxGoingToCapital = Math.round((userTaxGoingToDebt - userTaxGoingToPob) * 0.65);
  const userTaxGoingToShortTerm = userTaxGoingToDebt - userTaxGoingToPob - userTaxGoingToCapital;

  return (
    <div className="space-y-10">
      {/* Chapter Header */}
      <header className="space-y-3 max-w-3xl">
        <span className="text-xs font-mono uppercase tracking-widest text-rose-800 font-semibold block">
          Part 1 of 8 • Your Tax Bill
        </span>
        <h1 className="fluid-section-title font-serif font-bold text-slate-900">
          How Much of Your Property Tax Bill Goes to Paying Off Debt?
        </h1>
        <p className="text-base sm:text-lg text-slate-700 leading-relaxed">
          Think of the city’s budget like a family paycheck. Before Quincy can pay for teachers,
          police, firefighters, or fixing potholes,{' '}
          <strong className="text-slate-900">
            {debtSharePct.toFixed(1)} cents of every budget dollar
          </strong>{' '}
          goes straight to paying off past loans and interest. That payment has doubled in just
          four years—from $47.3M in 2023 to <strong>$94.6M this year</strong>.
        </p>
      </header>

      {/* Interactive Receipt */}
      <section
        aria-label="Your household debt receipt"
        className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-8 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-dashed border-stone-300">
          <div>
            <h2 className="text-lg font-serif font-bold text-slate-900">
              Your Household Debt Receipt
            </h2>
            <p className="text-xs text-slate-500">
              Slide to match your yearly property tax bill
            </p>
          </div>
          <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-stone-100 text-slate-700">
            FY2027 Budget
          </span>
        </div>

        {/* Slider */}
        <div className="bg-paper-50 p-4 sm:p-5 rounded-xl border border-stone-200 space-y-2.5">
          <div className="flex flex-wrap justify-between items-baseline gap-2">
            <label
              htmlFor="tax-bill-slider"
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
            id="tax-bill-slider"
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

        {/* Receipt Rows */}
        <div className="space-y-3 text-sm">
          <div className="flex justify-between items-baseline py-2 border-b border-stone-100 gap-4">
            <span className="text-slate-700">1. Paying off the 2021 pension loan</span>
            <span className="font-mono font-semibold text-slate-900 shrink-0">
              ${userTaxGoingToPob.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between items-baseline py-2 border-b border-stone-100 gap-4">
            <span className="text-slate-700">2. Paying for schools, roads &amp; city buildings</span>
            <span className="font-mono font-semibold text-slate-900 shrink-0">
              ${userTaxGoingToCapital.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between items-baseline py-2 border-b border-stone-100 gap-4">
            <span className="text-slate-700">3. Interest on short-term bridge loans &amp; downtown</span>
            <span className="font-mono font-semibold text-slate-900 shrink-0">
              ${userTaxGoingToShortTerm.toLocaleString()}
            </span>
          </div>

          <div className="flex flex-wrap justify-between items-center gap-3 p-4 rounded-xl bg-rose-50 border border-rose-200">
            <div>
              <span className="text-sm font-semibold text-rose-950 block">
                Your share going to debt &amp; interest
              </span>
              <span className="text-xs text-rose-800">
                {debtSharePct.toFixed(1)}¢ of every tax dollar before city services
              </span>
            </div>
            <span className="text-2xl font-mono font-bold text-rose-800">
              ${userTaxGoingToDebt.toLocaleString()}/yr
            </span>
          </div>
        </div>
      </section>

      {/* City Budget Split Pie Chart */}
      <section
        aria-label="City budget split"
        className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-8 space-y-6"
      >
        <div>
          <h2 className="text-lg font-serif font-bold text-slate-900">
            Where Every $1 of Quincy’s City Budget Goes
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Out of Quincy’s <strong>$492.4M</strong> city operating budget this year,{' '}
            <strong>$94.6M ({debtSharePct.toFixed(1)}%)</strong> goes to loan payments, leaving{' '}
            <strong>{servicesSharePct.toFixed(1)}%</strong> for everything else.
          </p>
        </div>

        <div className="flex flex-col md:flex-row items-center gap-6 sm:gap-8">
          {/* Crisp SVG Pie Chart */}
          {(() => {
            const r = 50;
            const circ = 2 * Math.PI * r;
            const pobLen = (pobSharePct / 100) * circ;
            const nonPobLen = (nonPobDebtSharePct / 100) * circ;
            const servicesLen = (servicesSharePct / 100) * circ;

            return (
              <div className="relative shrink-0 flex flex-col items-center">
                <svg
                  viewBox="0 0 200 200"
                  className="w-48 h-48 sm:w-52 sm:h-52 -rotate-90 drop-shadow-sm"
                  role="img"
                  aria-label={`Pie chart: ${pobSharePct.toFixed(1)}% Pension Loan, ${nonPobDebtSharePct.toFixed(1)}% Other Loans & Interest, and ${servicesSharePct.toFixed(1)}% Schools, Police, Fire & Roads.`}
                >
                  {/* City Services (80.8%) */}
                  <circle
                    cx="100"
                    cy="100"
                    r={r}
                    fill="transparent"
                    stroke="#e7e5e4"
                    strokeWidth="100"
                    strokeDasharray={`${servicesLen} ${circ}`}
                    strokeDashoffset={-(pobLen + nonPobLen)}
                  />
                  {/* Other Loans & Interest (11.7%) */}
                  <circle
                    cx="100"
                    cy="100"
                    r={r}
                    fill="transparent"
                    stroke="#e11d48"
                    strokeWidth="100"
                    strokeDasharray={`${nonPobLen} ${circ}`}
                    strokeDashoffset={-pobLen}
                  />
                  {/* Pension Loan (7.5%) */}
                  <circle
                    cx="100"
                    cy="100"
                    r={r}
                    fill="transparent"
                    stroke="#f59e0b"
                    strokeWidth="100"
                    strokeDasharray={`${pobLen} ${circ}`}
                    strokeDashoffset={0}
                  />
                  {/* Clean outer ring */}
                  <circle
                    cx="100"
                    cy="100"
                    r="99"
                    fill="none"
                    stroke="#d6d3d1"
                    strokeWidth="2"
                  />
                </svg>
                <span className="mt-2 text-xs font-mono font-semibold text-rose-800">
                  {debtSharePct.toFixed(1)}% combined debt slice
                </span>
              </div>
            );
          })()}

          {/* Breakdown Legend Cards */}
          <div className="w-full flex-1 space-y-3 text-xs sm:text-sm">
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-amber-50/70 border border-amber-200">
              <span className="inline-flex items-center gap-2.5 text-slate-800 font-medium">
                <span className="w-3 h-3 rounded-full bg-amber-500 shrink-0" />
                Pension Loan (2021 POB)
              </span>
              <span className="font-mono font-bold text-slate-900">
                {pobSharePct.toFixed(1)}% <span className="text-slate-500 font-normal">($37.2M)</span>
              </span>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl bg-rose-50/70 border border-rose-200">
              <span className="inline-flex items-center gap-2.5 text-slate-800 font-medium">
                <span className="w-3 h-3 rounded-full bg-rose-600 shrink-0" />
                Other Loans &amp; Interest
              </span>
              <span className="font-mono font-bold text-slate-900">
                {nonPobDebtSharePct.toFixed(1)}% <span className="text-slate-500 font-normal">($57.4M)</span>
              </span>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl bg-paper-50 border border-stone-200">
              <span className="inline-flex items-center gap-2.5 text-slate-800 font-medium">
                <span className="w-3 h-3 rounded-full bg-stone-300 shrink-0" />
                Schools, Police, Fire &amp; Roads
              </span>
              <span className="font-mono font-bold text-slate-900">
                {servicesSharePct.toFixed(1)}% <span className="text-slate-500 font-normal">($397.8M)</span>
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
