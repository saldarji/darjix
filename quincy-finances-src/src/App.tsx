import { useEffect, useState } from 'react';
import { CHAPTERS, ChapterId } from './chapters';
import { ChapterLayout } from './components/ChapterLayout';
import { OverviewPage } from './components/OverviewPage';
import { HeroReceiptSection } from './components/HeroReceiptSection';
import { DebtAnatomySection } from './components/DebtAnatomySection';
import { CityLoansLedgerSection } from './components/CityLoansLedgerSection';
import { MaturityWallSection } from './components/MaturityWallSection';
import { RiskSimulatorsSection } from './components/RiskSimulatorsSection';
import { PeerComparisonSection } from './components/PeerComparisonSection';
import { NationalDebtComparisonSection } from './components/NationalDebtComparisonSection';
import { ConclusionSection } from './components/ConclusionSection';
import { GlossarySection } from './components/GlossarySection';
import { LevyLimitSection } from './components/LevyLimitSection';

type RouteId = ChapterId | 'preview-tax-cap';

function getRouteFromHash(): RouteId {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (raw === 'preview-tax-cap') return 'preview-tax-cap';
  const match = CHAPTERS.find((c) => c.id === raw);
  return match ? match.id : 'overview';
}

export function App() {
  const [routeId, setRouteId] = useState<RouteId>(() => getRouteFromHash());

  useEffect(() => {
    const onHashChange = () => {
      setRouteId(getRouteFromHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (nextId: RouteId) => {
    const targetHash = nextId === 'overview' ? '#/' : `#/${nextId}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    setRouteId(nextId);
  };

  const chapterForLayout: ChapterId = routeId === 'preview-tax-cap' ? 'overview' : routeId;

  return (
    <ChapterLayout currentChapterId={chapterForLayout} onNavigate={navigate}>
      {routeId === 'overview' && <OverviewPage onNavigate={navigate} />}
      {routeId === '1-tax-bill' && <HeroReceiptSection />}
      {routeId === '2-where-money-went' && <DebtAnatomySection />}
      {routeId === '3-city-loans' && <CityLoansLedgerSection />}
      {routeId === '4-2027-cliff' && <MaturityWallSection />}
      {routeId === '5-what-if' && <RiskSimulatorsSection />}
      {routeId === '6-neighbor-cities' && <PeerComparisonSection />}
      {routeId === '7-us-debt' && <NationalDebtComparisonSection />}
      {routeId === '8-next-steps' && <ConclusionSection />}
      {routeId === '9-glossary' && <GlossarySection />}
      {routeId === 'preview-tax-cap' && (
        <LevyLimitSection onBackToGuide={() => navigate('overview')} />
      )}
    </ChapterLayout>
  );
}

export default App;
