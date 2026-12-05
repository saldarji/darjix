import React, { useState } from 'react';
import { HeroReceiptSection } from './components/HeroReceiptSection';
import { DebtAnatomySection } from './components/DebtAnatomySection';
import { MaturityWallSection } from './components/MaturityWallSection';
import { RiskSimulatorsSection } from './components/RiskSimulatorsSection';
import { PeerComparisonSection } from './components/PeerComparisonSection';
import { NationalDebtComparisonSection } from './components/NationalDebtComparisonSection';
import { ConclusionSection } from './components/ConclusionSection';
import { BookOpen, ExternalLink, Landmark, Scale, ShieldAlert } from 'lucide-react';

export function App() {
  const [searchQuery, setSearchQuery] = useState('');

  const navItems = [
    { href: '#introduction', label: 'Introduction' },
    { href: '#step-1', label: '1. Your Household Debt Receipt' },
    { href: '#step-2', label: '2. Anatomy of the Liabilities' },
    { href: '#step-3', label: '3. Maturity Wall & BAN Cliff' },
    { href: '#step-4', label: '4. Rate & Risk Simulators' },
    { href: '#step-5', label: '5. Peer City Comparison' },
    { href: '#step-6', label: '6. US Debt Comparison' },
    { href: '#conclusion', label: '7. Conclusion & Action Items' },
  ];

  const glossaryTerms = [
    {
      term: 'Bond Anticipation Notes (BANs)',
      category: 'Short-Term Debt ($562.0M in Quincy)',
      definition:
        'Short-term interest-bearing notes (usually 1 year or less) issued to finance capital projects before converting them into long-term bonds. Per Quincy’s July & Sept 2026 Official Statements, Quincy carries $562.0M in 5.00% coupon BANs ($361.8M due Aug 13, 2027 and $200.2M due Oct 12, 2027), up +143% from $230.9M in May 2025.',
    },
    {
      term: 'Pension Obligation Bonds (POBs)',
      category: 'Taxable Arbitrage Bonds ($475M Issued / $432.9M Left)',
      definition:
        'Taxable general obligation bonds issued Dec 22, 2021 ($574.8M total P+I) to fund Quincy’s pension liability, locking in an unbreakable $37.17M/year debt payment through FY2040. Following 2022 investment losses, the system still carries an $82.1M projected unfunded liability (7/1/2025, 6.75% target).',
    },
    {
      term: 'District Improvement Financing (DIF)',
      category: 'Downtown Quincy Center Debt ($355.5M Issued)',
      definition:
        'A Massachusetts tool (M.G.L. c. 40Q) earmarking downtown incremental property tax growth to pay for public garages, roads, and utilities. Quincy carries $326.5M in short-term DIF BANs plus $29.0M in long-term DIF bonds ($355.5M total, with $350.5M authorized unissued)—all backed by the City’s General Fund if commercial growth lags.',
    },
    {
      term: 'Proposition 2½ & Debt Exclusions',
      category: 'Massachusetts Tax Levy Cap ($0 Excluded in Quincy)',
      definition:
        'Massachusetts law capping annual property tax levy growth at 2.5% plus new construction. Page 24 of Quincy’s Sept 2026 Official Statement confirms "None of the City’s outstanding debt is excluded from Proposition 2½"—meaning all $94.6M of FY2027 General Fund debt service competes directly with operating budgets.',
    },
    {
      term: 'Equalized Valuation (EQV) & Free Cash',
      category: 'Reserves ($2.06M Free Cash + $10.54M Stabilization)',
      definition:
        'EQV ($24.36B in 2024; $26.71B proposed 2026) is the MA DOR’s biennial full-value property estimate. Certified Free Cash dropped to $2.06M (7/1/2025) while Unassigned General Fund Balance fell from $30.05M (FY22) to $3.79M (FY25), alongside $10.54M in General Stabilization.',
    },
  ];

  const filteredGlossary = glossaryTerms.filter(
    (item) =>
      item.term.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.definition.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-paper-50 text-slate-900 flex flex-col">
      {/* Sticky Top Header & Step Navigation */}
      <div className="sticky top-0 z-40">
        <header
          className="bg-paper-50/95 backdrop-blur border-b border-stone-300"
          style={{
            fontFamily:
              '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
            fontFeatureSettings: 'normal',
          }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-6">
              <a
                href="https://darjix.com/"
                className="text-[28.125px] leading-[33.75px] font-bold text-black tracking-wider shrink-0"
              >
                DARJIX
              </a>
              <div className="hidden sm:flex items-center gap-6 text-[13.125px] font-medium text-slate-600">
                <a href="https://darjix.com/about" className="hover:text-black transition-colors">
                  About
                </a>
                <a href="https://darjix.com/contact" className="hover:text-black transition-colors">
                  Contact
                </a>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <a
                href="/quincy-finances/emma"
                className="px-3 py-1.5 rounded-lg bg-slate-900 text-paper-50 font-mono text-xs font-bold hover:bg-slate-800 transition-colors flex items-center gap-1.5"
              >
                <BookOpen className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                <span>EMMA Filings (36)</span>
              </a>
              <a
                href="#step-4"
                className="px-3 py-1.5 rounded-lg bg-civic-crimson text-paper-50 font-mono text-xs font-bold hover:bg-rose-700 transition-colors flex items-center gap-1.5"
              >
                <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Run Rate Simulator</span>
                <span className="sm:hidden">Simulator</span>
              </a>
            </div>
          </div>
        </header>

        {/* Standard Step-by-Step Analysis Navigation Bar (Below Header) */}
        <nav
          aria-label="Analysis steps"
          className="bg-paper-100/95 backdrop-blur border-b border-stone-300"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
            <ol className="flex items-center gap-1.5 overflow-x-auto lg:flex-wrap text-xs font-mono">
              {navItems.map((item) => (
                <li key={item.href} className="shrink-0">
                  <a
                    href={item.href}
                    className="inline-block px-3 py-1.5 rounded-lg bg-white border border-stone-300 text-slate-800 font-medium hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-colors whitespace-nowrap"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>
      </div>

      {/* Main Content */}
      <main className="flex-grow">
        <HeroReceiptSection />
        <DebtAnatomySection />
        <MaturityWallSection />
        <RiskSimulatorsSection />
        <PeerComparisonSection />
        <NationalDebtComparisonSection />
        <ConclusionSection />

        {/* Municipal Finance Glossary & Methodology Search Section */}
        <section id="methodology" className="py-14 bg-stone-100 border-b border-stone-300">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-mono font-bold uppercase tracking-widest text-slate-600 block mb-1">
                  Reference & Methodology
                </span>
                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 flex items-center gap-2">
                  <BookOpen className="w-6 h-6 text-rose-800" aria-hidden="true" />
                  Municipal Debt Glossary & Public Data Sources
                </h2>
              </div>

              {/* Semantic <search> landmark per modern-web-guidance */}
              <search className="w-full sm:w-80">
                <label htmlFor="glossary-search" className="sr-only">
                  Filter municipal finance terms
                </label>
                <input
                  id="glossary-search"
                  type="search"
                  placeholder="Filter terms (e.g., BANs, POB, DIF)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-stone-300 text-xs sm:text-sm font-mono text-slate-900 placeholder:text-slate-400"
                />
              </search>
            </div>

            {/* Exclusive Accordion Set using <details name="..."> per modern-web-guidance */}
            <div className="space-y-3 mb-10">
              {filteredGlossary.map((item, idx) => (
                <details
                  key={item.term}
                  name="quincy-finance-glossary"
                  open={idx === 0}
                  className="methodology-drawer bg-white rounded-xl border border-stone-300 p-4 shadow-sm"
                >
                  <summary className="cursor-pointer font-serif font-bold text-base sm:text-lg text-slate-900 flex items-center justify-between">
                    <span className="flex flex-wrap items-center gap-2.5">
                      <span>{item.term}</span>
                      <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full bg-stone-100 text-slate-700 border border-stone-300">
                        {item.category}
                      </span>
                    </span>
                  </summary>
                  <p className="mt-3 pt-3 border-t border-stone-200 text-sm sm:text-base text-slate-700">
                    {item.definition}
                  </p>
                </details>
              ))}
            </div>

            {/* Official Public Data Sources Attribution */}
            <figure className="bg-white p-6 rounded-2xl border border-stone-300">
              <blockquote
                cite="https://www.mass.gov/orgs/division-of-local-services"
                className="text-sm text-slate-700 space-y-2"
              >
                <p className="font-semibold text-slate-900 flex items-center gap-2">
                  <Scale className="w-4 h-4 text-blue-800" aria-hidden="true" />
                  Data Verification & Public Record Citations:
                </p>
                <p>
                  All figures in this interactive investigation are synthesized from publicly
                  available municipal disclosures and local reporting: (1) City of Quincy Office of
                  Municipal Finance Annual Debt Books, Official Statements for General Obligation
                  Bonds & BANs, and FY2025–FY2026 Operating Budget filings; (2) Massachusetts
                  Department of Revenue Division of Local Services (DLS) Municipal Finance Trend
                  Dashboard & Category 6 Debt Service Databank for Quincy, Cambridge, Somerville,
                  Medford, Brockton, Lynn, Springfield, and New Bedford; (3) Federal Reserve
                  Economic Data (FRED) and Congressional Budget Office (CBO) federal net interest
                  baselines; and (4) The Patriot Ledger’s May 4, 2026 reporting on Quincy’s $1.8B
                  outstanding debt, unfunded pension liability ($165.2M in 2007 to $426.7M in 2021,
                  95–96% funded in May 2026), and $330M in short-term DIF debt.
                </p>
              </blockquote>
              <figcaption className="mt-4 pt-3 border-t border-stone-200 flex flex-wrap gap-4 text-xs font-mono text-blue-800">
                <a
                  href="https://www.quincyma.gov/departments/municipal_finance/index.php"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  <cite>Quincy Office of Municipal Finance</cite>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
                <a
                  href="/quincy-finances/emma"
                  className="inline-flex items-center gap-1 font-semibold text-rose-800 hover:underline"
                >
                  <cite>Quincy Bond &amp; Note Compendium (36 MSRB EMMA Filings)</cite>
                </a>
                <a
                  href="https://finance.quincyma.gov"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  <cite>Quincy Open Finance Portal (ClearGov)</cite>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
                <a
                  href="https://www.mass.gov/orgs/division-of-local-services"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  <cite>MA DOR Division of Local Services (DLS) Databank</cite>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
                <a
                  href="https://www.patriotledger.com/story/news/politics/government/2026/05/04/quincy-ma-debt-city-council-downtown/89879473007/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  <cite>The Patriot Ledger: Quincy $1.8B Debt Details (May 4, 2026)</cite>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </figcaption>
            </figure>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono">
            <div className="flex items-center gap-2">
              <Landmark className="w-4 h-4 text-amber-400" aria-hidden="true" />
              <span>City of Quincy Municipal Debt & Taxpayer Risk Infographic</span>
            </div>
            <div className="text-slate-400">
              Validated against Sept 28, 2026 MSRB EMMA Official Statements • Built for civic transparency
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-800 text-xs text-slate-300 leading-relaxed text-center sm:text-left">
            <strong className="text-amber-400 font-mono uppercase tracking-wider mr-1.5">
              Disclaimer:
            </strong>
            This site was made with Gemini (AI) using publicly available municipal and state
            financial disclosures. If you notice any issues with the data or calculations, please
            contact me using the form on the{' '}
            <a
              href="https://darjix.com/contact"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-400 underline hover:text-amber-300 font-medium inline-flex items-center gap-1"
            >
              <span>contact page</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>{' '}
            (<span className="font-mono text-slate-400">https://darjix.com/contact</span>).
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
