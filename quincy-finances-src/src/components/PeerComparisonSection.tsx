import React, { useState } from 'react';
import { PEER_CITIES_COMPARISON as cities } from '../data/quincyFinancesData';
import { QUINCY_EMMA_METADATA } from '../data/quincyEmmaData';

type City = (typeof cities)[number];
const stateReport = 'https://dls-gw.dor.state.ma.us/reports/rdPage.aspx?rdReport=Dashboard.Cat_';
const notesReport = 'https://www.mass.gov/doc/fy2020-fy2022-debt-analysis/download';
const millions = (amount: number) => '$' + (amount / 1_000_000).toFixed(1) + 'M';
const dollars = (amount: number) => '$' + amount.toLocaleString('en-US');
const percent = (amount: number) => amount.toFixed(1) + '%';

const measures = {
  paymentShare: {
    label: 'Share of budget for debt payments',
    scope: '2025 • General Fund payments ÷ total city budget',
    explanation: 'For every $100 in the city budget, Quincy paid about $15 toward debt from its main account, called the General Fund. Cambridge paid about $9.',
    format: percent,
  },
  perResident: {
    label: 'Long-term debt per person',
    scope: '2025 • Citywide long-term loans',
    explanation: 'We divided unpaid long-term loans by the number of residents. This leaves out short-term loans and future interest. No one gets a bill for this amount.',
    format: dollars,
  },
  shortTermNotes2022: {
    label: 'Short-term loans in 2022',
    scope: '2022 • Citywide loans ahead of long-term borrowing',
    explanation: 'This older state report shows temporary loans cities took out while arranging long-term financing. Look for “Bond Anticipation Notes” in column K of the Debt sheet. Quincy’s $562M elsewhere in the guide comes from 2026.',
    format: millions,
  },
  savings: {
    label: 'Rainy-day savings and available cash',
    scope: 'June 30 and July 1, 2025 • General city funds',
    explanation: 'We added general rainy-day savings on June 30 to money left over and available to spend on July 1. The state lists that cash under fiscal year 2026, which started that day. Savings set aside for specific projects are excluded.',
    format: millions,
  },
};

type Measure = keyof typeof measures;

function Sources({ city, measure }: { city: City; measure?: Measure }) {
  const name = encodeURIComponent(city.city);
  const debt = stateReport + '6_Reports.LongTermDebt351&iclMuni=' + city.code + '&iclYear=2025';
  const savings = stateReport + '1_Reports.StablPerBudget351&iclMuni=' + name + '&iclYear=2025';
  const cash = stateReport + '1_Reports.CertifiedFreeCashBudget351&iclMuni=' + name + '&iclYear=2026';
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-sans font-medium text-rose-800">
      {(!measure || measure === 'paymentShare' || measure === 'perResident') && (
        <a className="underline" href={debt}>{city.city} debt and budget</a>
      )}
      {(!measure || measure === 'savings') && (
        <>
          <a className="underline" href={savings}>{city.city} savings</a>
          <a className="underline" href={cash}>{city.city} cash</a>
        </>
      )}
      {(!measure || measure === 'shortTermNotes2022') && (
        <a className="underline" href={notesReport}>State spreadsheet (city {city.code})</a>
      )}
    </div>
  );
}

export const PeerComparisonSection: React.FC = () => {
  const [active, setActive] = useState<Measure>('paymentShare');
  const measure = measures[active];
  const maximum = Math.max(...cities.map((city) => city[active]));

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <span className="text-xs font-mono uppercase tracking-widest text-rose-800 font-semibold block">
          Part 7 of 10 • How Quincy Compares
        </span>
        <h1 className="fluid-section-title font-serif font-bold text-slate-900">
          How Much Do Other Cities Spend on Debt?
        </h1>
        <p className="text-base sm:text-lg text-slate-700 leading-relaxed">
          Quincy spent the largest share of its budget on debt among these eight cities.
          We used Massachusetts reports so each comparison covers the same year and the same
          kinds of borrowing across all eight cities.
        </p>
        <details className="text-sm text-slate-700">
          <summary className="cursor-pointer font-semibold">Why does Quincy show 15% here and 19.2% elsewhere?</summary>
          <p className="mt-2">
            For the year ending June 2025, the state divides $65.9 million in payments from
            Quincy’s main account by the city’s total $439.2 million budget. The
            {' '}<a className="underline" href={QUINCY_EMMA_METADATA.official_debt_summary.source_pdf_url}>
              city’s 2027 plan (page 28)
            </a> uses only the main account for both numbers. It sets aside $94.6 million
            of $492.4 million. Both the year and what counts toward the budget change.
          </p>
        </details>
      </header>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Choose what to compare">
        {(Object.keys(measures) as Measure[]).map((key) => (
          <button key={key} type="button" aria-pressed={active === key} onClick={() => setActive(key)}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border ${active === key
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-700 border-stone-200 hover:border-slate-400'}`}>
            {measures[key].label}
          </button>
        ))}
      </div>
      <section className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-7 space-y-4">
        <div aria-live="polite">
          <h2 className="text-lg font-serif font-bold">{measure.label}</h2>
          <p className="text-sm text-slate-700 mt-1">{measure.explanation}</p>
        </div>
        {cities.map((city) => {
          const isQuincy = city.city === 'Quincy';
          return (
            <div key={city.code} className={`p-3 rounded-xl space-y-2 ${isQuincy ? 'bg-rose-50' : 'bg-paper-50'}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2 font-bold">
                <span>{city.city}</span>
                <span className="font-mono">{measure.format(city[active])}</span>
              </div>
              <div className="h-3 bg-stone-200 rounded-full overflow-hidden">
                <div style={{ width: (100 * city[active]) / maximum + '%' }}
                  className={`h-full ${isQuincy ? 'bg-rose-700' : 'bg-slate-600'}`} />
              </div>
              <p className="text-xs text-slate-600">{measure.scope}</p>
              <Sources city={city} measure={active} />
            </div>
          );
        })}
      </section>

      <details className="methodology-drawer bg-white rounded-2xl border border-stone-200 p-4">
        <summary className="cursor-pointer text-sm font-semibold">View all eight cities and sources</summary>
        <p className="mt-3 text-xs text-slate-600">M means million. We calculated each result before rounding.</p>
        <p className="mt-2 text-xs text-slate-600 sm:hidden">Swipe sideways for more columns.</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-stone-300 text-slate-600">
                <th className="sticky left-0 bg-white text-left min-w-[96px]">City</th>
                {['Total budget 2025', 'General Fund payments 2025', 'Budget share 2025',
                  'City long-term debt 2025', 'Residents 2025', 'Debt per person 2025',
                  'General savings June 2025', 'Available cash July 2025', 'Combined savings 2025',
                  'City short-term loans 2022'].map((heading) => (
                  <th key={heading} className="p-2 min-w-[100px]">{heading}</th>
                ))}
                <th className="text-left min-w-[150px]">State reports</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {cities.map((city) => (
                <tr key={city.code} className={city.city === 'Quincy' ? 'bg-rose-50' : ''}>
                  <th scope="row" className={`sticky left-0 py-3 text-left ${city.city === 'Quincy' ? 'bg-rose-50' : 'bg-white'}`}>
                    {city.city}
                  </th>
                  <td>{millions(city.budget2025)}</td>
                  <td>{millions(city.payments2025)}</td>
                  <td>{percent(city.paymentShare)}</td>
                  <td>{millions(city.longTermDebt2025)}</td>
                  <td>{city.population2025.toLocaleString('en-US')}</td>
                  <td>{dollars(city.perResident)}</td>
                  <td>{millions(city.generalSavingsJune2025)}</td>
                  <td>{millions(city.availableCashJuly2025)}</td>
                  <td>{millions(city.savings)}</td>
                  <td>{millions(city.shortTermNotes2022)}</td>
                  <td className="text-left py-2"><Sources city={city} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
};
