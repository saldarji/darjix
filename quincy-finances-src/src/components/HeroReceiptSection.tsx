import React, { useState } from 'react';
import { QUINCY_HEADLINE_METRICS } from '../data/quincyFinancesData';
import { AlertTriangle, Building2, Calculator, ExternalLink, FileText } from 'lucide-react';

export const HeroReceiptSection: React.FC = () => {
  const [householdTaxInput, setHouseholdTaxInput] = useState<number>(
    QUINCY_HEADLINE_METRICS.averageSingleFamilyTaxBill
  );

  const debtPerResident = Math.round(
    (QUINCY_HEADLINE_METRICS.directDebtPrincipalM * 1_000_000) /
      QUINCY_HEADLINE_METRICS.population
  );
  const debtWithInterestPerResident = Math.round(
    (QUINCY_HEADLINE_METRICS.totalDebtWithInterestM * 1_000_000) /
      QUINCY_HEADLINE_METRICS.population
  );
  const debtPerHousehold = Math.round(
    (QUINCY_HEADLINE_METRICS.directDebtPrincipalM * 1_000_000) /
      QUINCY_HEADLINE_METRICS.households
  );
  const debtWithInterestPerHousehold = Math.round(
    (QUINCY_HEADLINE_METRICS.totalDebtWithInterestM * 1_000_000) /
      QUINCY_HEADLINE_METRICS.households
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

  return (
    <>
      {/* =====================================================================
          INTRODUCTION SECTION
      ===================================================================== */}
      <section id="introduction" className="py-12 md:py-16 border-b border-stone-300 scroll-mt-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono text-slate-600">
              Validated Primary Sources: Sept 28, 2026 &amp; July 23, 2026 MSRB EMMA Official Statements • FY2025 Audited ACFR • MA DOR DLS
            </span>
            <a
              href="/quincy-finances/emma"
              className="inline-flex items-center gap-1 text-xs font-mono font-bold text-rose-800 hover:underline"
            >
              <span>Inspect All 36 EMMA Bond &amp; BAN Filings →</span>
            </a>
          </div>

          <div className="space-y-6">
            <h1 className="fluid-hero-title font-serif font-bold text-slate-900 tracking-tight">
              The $1.87 Billion Tab: Inside Quincy’s Debt Machine
            </h1>

            <p className="text-lg sm:text-xl text-slate-700 leading-relaxed font-normal">
              While the City of Quincy has not updated its local online Debt Overview since May 2025,
              legally required securities disclosures filed on <strong>MSRB EMMA</strong> through
              September 28, 2026 reveal the full picture: Quincy now carries{' '}
              <strong className="font-semibold text-slate-900">
                $1,546.3M in direct principal debt
              </strong>{' '}
              — or{' '}
              <strong className="font-semibold text-slate-900">
                $1,871.2M ($1.87B) including contracted bond and note interest
              </strong>
              . Driven by{' '}
              <strong className="font-semibold text-slate-900">
                $432.9M in remaining Pension Obligation Bonds
              </strong>
              ,{' '}
              <strong className="font-semibold text-slate-900">
                $355.5M in downtown Quincy Center DIF debt
              </strong>
              , and a surging{' '}
              <strong className="font-semibold text-rose-800">
                $562.0M in short-term “bridge loans” (BANs)
              </strong>{' '}
              (up +143% from $230.9M in May 2025), annual General Fund debt service has doubled in
              four years to <strong>$94.6M in FY2027</strong>.
            </p>

            {/* Dual Framing: Rationale vs. Explicit Taxpayer Risk */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-white border border-stone-300 shadow-sm">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-blue-800 font-bold mb-1.5">
                  <Building2 className="w-4 h-4" aria-hidden="true" />
                  Why the City Borrowed
                </div>
                <p className="text-sm text-slate-700">
                  Rebuild downtown Quincy Center infrastructure under Chapter 40Q DIF to attract
                  private commercial growth, construct modern schools and a new Public Safety
                  Headquarters, and fund the city’s pension liability with 2021 taxable bonds.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-rose-50/90 border border-rose-300 shadow-sm">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-rose-900 font-bold mb-1.5">
                  <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                  The Validated Risk to Taxpayers (Sept 2026 Filing)
                </div>
                <p className="text-sm text-rose-950">
                  Nearly <strong>$1 out of every $5 (19.2%)</strong> of Quincy’s FY2027 General Fund
                  budget goes to debt service, unrestricted reserves stand at just{' '}
                  <strong>$12.6M</strong> ($2.06M Free Cash + $10.54M Stabilization), S&amp;P carries
                  an <strong>AA- (Negative)</strong> rating, and <strong>$562.0M in BANs</strong> all
                  come due between August and October 2027.
                </p>
              </div>
            </div>

            {/* Key Stat Strip */}
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="p-3.5 rounded-lg bg-slate-900 text-white">
                <dt className="text-xs font-mono uppercase text-slate-300">Direct Principal Debt</dt>
                <dd className="text-2xl font-mono font-bold text-amber-400 mt-1">$1.55B</dd>
                <span className="text-[11px] text-slate-300 block mt-0.5">
                  $1,546.3M ($1.87B w/ interest)
                </span>
              </div>
              <div className="p-3.5 rounded-lg bg-white border border-stone-300">
                <dt className="text-xs font-mono uppercase text-slate-600">Per Resident</dt>
                <dd className="text-2xl font-mono font-bold text-slate-900 mt-1">
                  ${debtPerResident.toLocaleString()}
                </dd>
                <span className="text-[11px] text-slate-600 block mt-0.5">
                  ${debtWithInterestPerResident.toLocaleString()} incl. interest (101,636 pop.)
                </span>
              </div>
              <div className="p-3.5 rounded-lg bg-white border border-stone-300">
                <dt className="text-xs font-mono uppercase text-slate-600">Per Household</dt>
                <dd className="text-2xl font-mono font-bold text-slate-900 mt-1">
                  ${debtPerHousehold.toLocaleString()}
                </dd>
                <span className="text-[11px] text-slate-600 block mt-0.5">
                  ${debtWithInterestPerHousehold.toLocaleString()} incl. interest (~44,800 HH)
                </span>
              </div>
              <div className="p-3.5 rounded-lg bg-civic-crimson text-paper-50">
                <dt className="text-xs font-mono uppercase text-paper-50/90 font-semibold">
                  FY27 Budget Bite
                </dt>
                <dd className="text-2xl font-mono font-bold text-paper-50 mt-1">
                  {debtSharePct.toFixed(1)}%
                </dd>
                <span className="text-[11px] text-paper-50/90 font-medium block mt-0.5">
                  $94.6M of $492.4M GF budget
                </span>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* =====================================================================
          STEP 1: YOUR HOUSEHOLD DEBT RECEIPT
      ===================================================================== */}
      <section id="step-1" className="py-14 md:py-20 border-b border-stone-300 scroll-mt-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-rose-800 block mb-2">
              Step 1 • Your Household Debt Receipt (FY2027 Approved Budget)
            </span>
            <h2 className="fluid-section-title font-serif font-bold text-slate-900">
              How Much of Your Property Tax Bill Goes to Paying Off Debt?
            </h2>
            <p className="mt-3 text-slate-700 text-base sm:text-lg">
              Per Page 28 of the September 2026 Official Statement, Quincy’s General Fund debt
              service climbed from $47.3M (FY2023) to $89.1M (FY2026) and{' '}
              <strong>$94.6M in FY2027</strong>—meaning{' '}
              <strong>{debtSharePct.toFixed(1)} cents of every General Fund dollar</strong> goes to
              past borrowing before funding schools, police, fire, or road repairs.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Interactive Taxpayer Receipt Card */}
            <aside
              aria-label="Interactive Quincy Taxpayer Debt Receipt"
              className="lg:col-span-7 bg-white rounded-2xl border-2 border-slate-900 shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] p-6"
            >
              <div className="border-b-2 border-dashed border-slate-300 pb-4 mb-4 flex items-center justify-between">
                <h3 className="text-xl font-serif font-bold text-slate-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-rose-700" aria-hidden="true" />
                  Your Household Debt Receipt
                </h3>
                <span className="px-2.5 py-1 bg-slate-100 text-slate-800 font-mono text-xs font-semibold rounded">
                  FY2027 Budget
                </span>
              </div>

              {/* Interactive Tax Bill Slider */}
              <div className="mb-5 bg-stone-100 p-4 rounded-xl border border-stone-200">
                <div className="flex justify-between items-baseline mb-2">
                  <label
                    htmlFor="tax-bill-slider"
                    className="text-xs font-mono uppercase tracking-wider font-semibold text-slate-700 flex items-center gap-1.5"
                  >
                    <Calculator className="w-3.5 h-3.5 text-rose-700" aria-hidden="true" />
                    Enter Your Annual Property Tax Bill:
                  </label>
                  <span className="text-lg font-mono font-bold text-slate-900">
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
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setHouseholdTaxInput(val);
                    const pct = ((val - 3000) / (15000 - 3000)) * 100;
                    e.currentTarget.style.setProperty('--progress', `${pct}%`);
                  }}
                  style={
                    {
                      '--progress': `${((householdTaxInput - 3000) / 12000) * 100}%`,
                    } as React.CSSProperties
                  }
                  className="w-full cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono text-slate-600 mt-1">
                  <span>$3,000 (Condo)</span>
                  <span>$6,950 (Quincy Avg Home)</span>
                  <span>$15,000 (2-Fam/Comm)</span>
                </div>
              </div>

              {/* Receipt Line Items */}
              <div className="space-y-2.5 font-mono text-sm">
                <div className="flex justify-between py-1.5 border-b border-stone-200">
                  <span className="text-slate-700">1. Pension Loan Payments (2021 POBs)</span>
                  <span className="font-bold text-slate-900">
                    ${userTaxGoingToPob.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-stone-200">
                  <span className="text-slate-700">2. School, Public Safety &amp; Building Bonds</span>
                  <span className="font-bold text-slate-900">
                    ${Math.round((userTaxGoingToDebt - userTaxGoingToPob) * 0.65).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-stone-200">
                  <span className="text-slate-700">3. Short-Term BAN Interest &amp; DIF Debt</span>
                  <span className="font-bold text-slate-900">
                    ${Math.round((userTaxGoingToDebt - userTaxGoingToPob) * 0.35).toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-between items-center pt-3 pb-2 bg-rose-50 px-3 rounded-lg border border-rose-200">
                  <div>
                    <span className="text-xs uppercase font-bold text-rose-900 block">
                      Total Going Toward Debt &amp; Interest
                    </span>
                    <span className="text-[11px] text-rose-800">
                      ({debtSharePct.toFixed(1)}¢ of every General Fund dollar before city services)
                    </span>
                  </div>
                  <span className="text-xl font-bold text-rose-800">
                    ${userTaxGoingToDebt.toLocaleString()}/yr
                  </span>
                </div>
              </div>
            </aside>

            {/* Right Column: Visual Dollar Breakdown */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-stone-300 shadow-sm p-6 space-y-5">
              <div>
                <span className="text-xs font-mono uppercase tracking-wider font-bold text-slate-600 block mb-1">
                  Validated Budget Trends • Sept 2026 OS (Page 28)
                </span>
                <h3 className="text-lg font-serif font-bold text-slate-900">
                  Where Every $1 of Quincy’s FY2027 General Fund Goes
                </h3>
                <p className="text-sm text-slate-700 mt-1.5">
                  Out of Quincy’s approved <strong>$492.4M</strong> FY2027 General Fund operating
                  budget, <strong>$94.6M ({debtSharePct.toFixed(1)}%)</strong> is committed to debt
                  service (up from $89.1M / 18.9% in FY2026), leaving{' '}
                  <strong>{servicesSharePct.toFixed(1)}%</strong> for city operations.
                </p>
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono text-slate-700 mb-1.5">
                  <span>FY2027 General Fund Split</span>
                  <span className="font-bold text-rose-800">
                    {debtSharePct.toFixed(1)}% Debt Service
                  </span>
                </div>
                <div
                  className="h-6 w-full rounded-full overflow-hidden flex border border-slate-300"
                  role="img"
                  aria-label={`Bar chart showing ${debtSharePct.toFixed(1)}% of Quincy's FY2027 General Fund goes to debt service (${pobSharePct.toFixed(1)}% pension loans, ${nonPobDebtSharePct.toFixed(1)}% capital and bridge loans) and ${servicesSharePct.toFixed(1)}% goes to city services.`}
                >
                  <div
                    style={{ width: `${pobSharePct.toFixed(1)}%` }}
                    className="bg-amber-600 h-full"
                    title={`Pension Loans (POB): ${pobSharePct.toFixed(1)}%`}
                  />
                  <div
                    style={{ width: `${nonPobDebtSharePct.toFixed(1)}%` }}
                    className="bg-rose-700 h-full"
                    title={`School, Capital & BAN Debt Service: ${nonPobDebtSharePct.toFixed(1)}%`}
                  />
                  <div
                    style={{ width: `${servicesSharePct.toFixed(1)}%` }}
                    className="bg-slate-200 h-full"
                    title={`All Other City Services (Schools, Police, Fire, DPW): ${servicesSharePct.toFixed(1)}%`}
                  />
                </div>
                <div className="space-y-2 mt-4 text-xs font-mono text-slate-700">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2">
                      <span className="w-3 h-3 rounded-sm bg-amber-600 inline-block" />
                      Pension Loan Payments (POBs)
                    </span>
                    <span className="font-bold text-slate-900">
                      {pobSharePct.toFixed(1)}% ($37.2M)
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2">
                      <span className="w-3 h-3 rounded-sm bg-rose-700 inline-block" />
                      Capital Bonds &amp; BAN Debt Service
                    </span>
                    <span className="font-bold text-slate-900">
                      {nonPobDebtSharePct.toFixed(1)}% ($57.4M)
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2">
                      <span className="w-3 h-3 rounded-sm bg-slate-300 inline-block" />
                      Schools, Police, Fire, Roads &amp; Services
                    </span>
                    <span className="font-bold text-slate-900">
                      {servicesSharePct.toFixed(1)}% ($397.8M)
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-stone-200 flex items-center justify-between text-xs font-mono text-slate-600">
                  <span>4-Yr Debt Service Surge: $47.3M (FY23) → $94.6M (FY27)</span>
                  <a
                    href="https://emma.msrb.org/P31466302-P31137596-P31551109.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-rose-800 hover:underline"
                  >
                    <span>OS p. 28</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
