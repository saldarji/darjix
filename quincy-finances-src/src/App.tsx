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

function getChapterFromHash(): ChapterId {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (raw === 'preview-tax-cap') return '5-tax-cap';
  const match = CHAPTERS.find((c) => c.id === raw);
  return match ? match.id : 'overview';
}

export function App() {
  const [chapterId, setChapterId] = useState<ChapterId>(() => getChapterFromHash());

  useEffect(() => {
    const onHashChange = () => {
      setChapterId(getChapterFromHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (nextId: ChapterId) => {
    const targetHash = nextId === 'overview' ? '#/' : `#/${nextId}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    setChapterId(nextId);
  };

  return (
    <ChapterLayout currentChapterId={chapterId} onNavigate={navigate}>
      {chapterId === 'overview' && <OverviewPage onNavigate={navigate} />}
      {chapterId === '1-tax-bill' && <HeroReceiptSection />}
      {chapterId === '2-where-money-went' && <DebtAnatomySection />}
      {chapterId === '3-city-loans' && <CityLoansLedgerSection />}
      {chapterId === '4-2027-cliff' && <MaturityWallSection />}
      {chapterId === '5-tax-cap' && <LevyLimitSection />}
      {chapterId === '6-what-if' && <RiskSimulatorsSection />}
      {chapterId === '7-neighbor-cities' && <PeerComparisonSection />}
      {chapterId === '8-us-debt' && <NationalDebtComparisonSection />}
      {chapterId === '9-next-steps' && <ConclusionSection />}
      {chapterId === '10-glossary' && <GlossarySection />}
    </ChapterLayout>
  );
}

export default App;
