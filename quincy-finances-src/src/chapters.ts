export type ChapterId =
  | 'overview'
  | '1-tax-bill'
  | '2-where-money-went'
  | '3-city-loans'
  | '4-2027-cliff'
  | '5-tax-cap'
  | '6-what-if'
  | '7-neighbor-cities'
  | '8-us-debt'
  | '9-next-steps'
  | '10-glossary';

export interface ChapterMeta {
  id: ChapterId;
  number: number; // 0 for overview, 1..8 for chapters
  shortTitle: string;
  fullTitle: string;
  subtitle: string;
}

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 'overview',
    number: 0,
    shortTitle: 'Overview',
    fullTitle: 'Quincy’s $1.87 Billion Debt, Explained',
    subtitle: 'A plain-English guide to what the city owes and why it matters to your wallet.',
  },
  {
    id: '1-tax-bill',
    number: 1,
    shortTitle: 'Your Tax Bill',
    fullTitle: 'Your Household Debt Receipt',
    subtitle: 'How many cents of every tax dollar go to paying off old loans before city services.',
  },
  {
    id: '2-where-money-went',
    number: 2,
    shortTitle: 'Where It Went',
    fullTitle: 'What Quincy Actually Borrowed For',
    subtitle: 'The four buckets behind Quincy’s $1.55 billion in borrowed principal.',
  },
  {
    id: '3-city-loans',
    number: 3,
    shortTitle: 'All City Loans',
    fullTitle: 'Every City Bond & Loan (2008–2026)',
    subtitle: 'Browse the full list of individual city borrowings and the projects inside them.',
  },
  {
    id: '4-2027-cliff',
    number: 4,
    shortTitle: 'The 2027 Cliff',
    fullTitle: 'The $562M 2027 “Balloon Payment”',
    subtitle: 'Why half a billion in short-term IOUs coming due in 2027 could raise yearly bills.',
  },
  {
    id: '5-tax-cap',
    number: 5,
    shortTitle: 'The Tax Cap',
    fullTitle: 'Levy Limit, Ceiling & Override Risk',
    subtitle: 'Why Quincy’s 2.5% tax cushion is projected to run out by FY28–FY29—and what comes next.',
  },
  {
    id: '6-what-if',
    number: 6,
    shortTitle: 'What If? Lab',
    fullTitle: '“What If?” Calculators',
    subtitle: 'Test how interest rates, downtown growth, and stock returns affect taxpayers.',
  },
  {
    id: '7-neighbor-cities',
    number: 7,
    shortTitle: 'Neighbor Cities',
    fullTitle: 'How Quincy Compares to Other Cities',
    subtitle: 'Side-by-side with Cambridge, Somerville, Medford, Brockton, Lynn, Springfield & New Bedford.',
  },
  {
    id: '8-us-debt',
    number: 8,
    shortTitle: 'vs. U.S. Debt',
    fullTitle: 'Quincy vs. The U.S. National Debt',
    subtitle: 'Why Quincy spends a bigger share of its budget on debt than Washington—without a printing press.',
  },
  {
    id: '9-next-steps',
    number: 9,
    shortTitle: 'Next Steps',
    fullTitle: 'What Happens Next',
    subtitle: 'Practical steps and questions for Quincy residents.',
  },
  {
    id: '10-glossary',
    number: 10,
    shortTitle: 'Glossary & Sources',
    fullTitle: 'Glossary & Sources',
    subtitle: 'Plain-English definitions for every term in the guide, plus public data sources.',
  },
];

export const TOTAL_CHAPTERS = CHAPTERS.length - 1; // 8 numbered chapters
