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

function getChapterFromHash(): ChapterId {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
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
      {chapterId === '5-what-if' && <RiskSimulatorsSection />}
      {chapterId === '6-neighbor-cities' && <PeerComparisonSection />}
      {chapterId === '7-us-debt' && <NationalDebtComparisonSection />}
      {chapterId === '8-next-steps' && <ConclusionSection />}
      {chapterId === '9-glossary' && <GlossarySection />}
    </ChapterLayout>
  );
}

export default App;
