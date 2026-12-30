export interface DebtBucket {
  id: string;
  name: string;
  shortName: string;
  amountMillions: number;
  sharePercent: number;
  category: 'long-term-go' | 'pob' | 'short-term-ban' | 'dif';
  interestType:
    | 'Fixed Tax-Exempt'
    | 'Fixed Taxable (POB)'
    | 'Variable / Short-Term Rollover'
    | 'Mixed (Bonds + BANs)';
  avgRatePercent: number;
  maturityHorizon: string;
  cityRationale: string;
  taxpayerRisk: string;
  riskSeverity: 'Moderate' | 'High' | 'Critical';
  examples: string[];
  colorHex: string;
}

export interface AnnualDebtScheduleRow {
  fiscalYear: number;
  principal: number;
  pensionPrincipal: number;
  interest: number;
}

/**
 * Validated figures from City of Quincy Official Statement Dated September 10, 2026
 * (Issue P3408283, $200,222,182 GO BANs; Direct Debt Summary pp. 44–46, Budget Trends p. 28,
 * Reserves pp. 40–41, Retirement & OPEB pp. 49–53) and July 14, 2026 Official Statement (P2446117).
 */
export const QUINCY_HEADLINE_METRICS = {
  directDebtPrincipalM: 1546.3, // $1,546,306,094 exact ($984,303,173 LT Bonds + $562,002,921 ST BANs)
  totalDebtWithInterestM: 1872.2, // $1,872,248,741 ($1,280.75M bonds + $591.50M notes)
  authorizedUnissuedM: 691.5, // $691.5M authorized unissued ($532.0M in BANs + $159.5M unissued)
  may2025ReportedBansM: 230.9, // $230,896,416 short-term BANs in City's last May 2025 Debt Overview
  unfundedPensionLiability2007M: 165.2,
  unfundedPensionLiability2021M: 479,
  unfundedPensionLiability2025ProjM: 82.1, // Projected 7/1/2025 UAAL after 2022 investment losses (OS p. 50)
  netOpebLiabilityM: 664.8, // $649.8M City + $15.0M Quincy College Net OPEB Liability (OS pp. 52–53)
  population: 101636, // 2020 Federal Census (OS p. 43)
  households: 44800,
  fy2026OperatingBudgetM: 471.2, // $471,202,283 FY26 General Fund budget (OS p. 28)
  fy2026TotalDebtServiceM: 89.1, // $89,072,350 FY26 General Fund debt service (18.90%, OS p. 28)
  fy2027OperatingBudgetM: 492.362846, // $492,362,846 approved FY27 General Fund budget (OS p. 28)
  fy2027TotalDebtServiceM: 94.605923, // $94,605,923 approved FY27 General Fund debt service (19.21%, OS p. 28)
  annualPobDebtServiceM: 37.17, // Illustrative split of General Fund debt service
  shortTermBansOutstandingM: 562.0, // $562,002,921 ($361.78M due 8/13/2027 + $200.22M due 10/12/2027)
  shortTermBansDifM: 326.5, // $326,500,000 DIF BANs
  shortTermBansNonDifM: 235.5, // $235,502,921 Non-DIF BANs
  longTermBondsOutstandingM: 984.3, // $984,303,173 total LT bonds outstanding at 6/30/2026 (OS p. 44)
  pobPrincipalIssuedM: 475.0,
  pobPrincipalRemainingM: 432.9, // $432,900,000 remaining POB principal at 6/30/2026 (OS p. 44)
  generalCapitalBondsM: 522.4, // $522,366,173 non-POB, non-DIF LT bonds (General, School, Water/Sewer, CPA)
  quincyCenterDifBondsM: 29.0, // $29,037,000 long-term DIF bonds
  quincyCenterDifTotalDebtM: 355.5, // $355,537,000 ($326.5M DIF BANs + $29.04M DIF Bonds)
  freeCashCertifiedM: 2.06, // $2,055,909 certified Free Cash as of 7/1/2025 (OS p. 40)
  generalStabilizationM: 10.54, // $10,543,751 Stabilization Fund at 6/30/2026 (OS p. 41)
  unusedProp25LevyCapacityM: 24.05, // $24,046,285 FY26 unused levy capacity, expected used to balance FY27 (OS p. 24)
  creditRatingSP: 'SP-1+ Short-Term',
  averageSingleFamilyTaxBill: 6950, // Reflects FY26 $11.78/thousand residential rate
};

export interface Prop25LevyYear {
  fiscalYear: string;
  taxLevyM: number;
  maxLevyLimitM: number;
  unusedCapacityM: number;
  primaryLevyCeilingM: number;
  isProjected?: boolean;
  note?: string;
}

/**
 * Source: City of Quincy September 10, 2026 Official Statement, p. 24 ("Unused Levy Capacity").
 * FY2027–FY2029 are illustrative projections based on Footnote (2) ("The City expects to use
 * the majority, if not all, of this amount [$24.05M] for purposes of balancing the FY2027 budget")
 * and ~4.3% annual Levy Limit growth (2.5% statutory increase + ~1.8% average new growth).
 */
export const PROP_25_LEVY_HISTORY: Prop25LevyYear[] = [
  {
    fiscalYear: 'FY22',
    taxLevyM: 257.85,
    maxLevyLimitM: 299.03,
    unusedCapacityM: 41.18,
    primaryLevyCeilingM: 472.81,
  },
  {
    fiscalYear: 'FY23',
    taxLevyM: 264.33,
    maxLevyLimitM: 313.46,
    unusedCapacityM: 49.13,
    primaryLevyCeilingM: 521.45,
  },
  {
    fiscalYear: 'FY24',
    taxLevyM: 290.89,
    maxLevyLimitM: 328.22,
    unusedCapacityM: 37.32,
    primaryLevyCeilingM: 567.0,
  },
  {
    fiscalYear: 'FY25',
    taxLevyM: 312.3,
    maxLevyLimitM: 343.61,
    unusedCapacityM: 31.31,
    primaryLevyCeilingM: 593.77,
  },
  {
    fiscalYear: 'FY26',
    taxLevyM: 334.84,
    maxLevyLimitM: 358.89,
    unusedCapacityM: 24.05,
    primaryLevyCeilingM: 622.7,
    note: 'OS p. 24: City expects to use most or all of this $24.05M to balance FY27.',
  },
  {
    fiscalYear: 'FY27 (Proj.)',
    taxLevyM: 368.0,
    maxLevyLimitM: 374.3,
    unusedCapacityM: 6.3,
    primaryLevyCeilingM: 647.6,
    isProjected: true,
    note: 'Absorbs most of the remaining cushion as budget & debt service grow.',
  },
  {
    fiscalYear: 'FY28 (Proj.)',
    taxLevyM: 390.4,
    maxLevyLimitM: 390.4,
    unusedCapacityM: 0.0,
    primaryLevyCeilingM: 673.5,
    isProjected: true,
    note: '$562M short-term BANs come due; cushion hits $0 without cuts or an override.',
  },
  {
    fiscalYear: 'FY29 (Proj.)',
    taxLevyM: 407.2,
    maxLevyLimitM: 407.2,
    unusedCapacityM: 0.0,
    primaryLevyCeilingM: 700.4,
    isProjected: true,
    note: 'Zero excess capacity remaining; tax growth capped at 2.5% + new growth.',
  },
];

/**
 * Four mutually-exclusive buckets summing to the exact $1,546.3M Direct Debt Principal
 * reported on Page 44 of the September 2026 Official Statement (zero double-counting).
 * Note: Total Short-Term BAN exposure across DIF ($326.5M) + Non-DIF ($235.5M) is $562.0M (36.3%).
 */
export const QUINCY_DEBT_BUCKETS: DebtBucket[] = [
  {
    id: 'core-capital-bonds',
    name: 'Core Capital, School & Utility GO Bonds (Non-POB, Non-DIF)',
    shortName: 'Core Capital GO Bonds',
    amountMillions: 522.4,
    sharePercent: 33.8,
    category: 'long-term-go',
    interestType: 'Fixed Tax-Exempt',
    avgRatePercent: 3.45,
    maturityHorizon: 'Staggered through FY2052',
    cityRationale:
      'Traditional long-term municipal borrowing for physical infrastructure—$323.5M in general city facilities/roads/parks, $82.1M in school construction, $86.9M in water/sewer/MCWT/MWRA utility infrastructure, and $29.9M in Community Preservation Act (CPA) land purchases.',
    taxpayerRisk:
      'Proposition 2½ Operating Squeeze: Per Page 24 of the Sept 2026 Official Statement, zero dollars of Quincy’s debt is excluded from Proposition 2½—meaning every dollar of General Fund debt service ($94.6M in FY2027, double FY2023’s $47.3M) directly crowds out school, police, fire, and road operating budgets.',
    riskSeverity: 'Moderate',
    examples: [
      'General Non-DIF Bonds: $323.5M (Public Safety HQ, Animal Shelter, Roads, Seawalls)',
      'MSBA & School Bonds: $82.1M (South West/Sterling MS, North Quincy HS, Special Ed Center)',
      'Water/Sewer/MCWT/MWRA ($86.9M) & CPA Open Space Bonds ($29.9M)',
    ],
    colorHex: '#3182ed',
  },
  {
    id: 'pension-obligation-bonds',
    name: 'Pension Obligation Bonds (2021 Taxable POB Series)',
    shortName: 'Pension Bonds (POB)',
    amountMillions: 432.9,
    sharePercent: 28.0,
    category: 'pob',
    interestType: 'Fixed Taxable (POB)',
    avgRatePercent: 2.89,
    maturityHorizon: 'Fixed through Dec 2039 (FY2040)',
    cityRationale:
      'Issued $475.0M on December 22, 2021 ($432.9M principal remaining at 6/30/2026) to fund the Quincy Retirement System unfunded liability, betting PRIT/pension market returns (6.75% actuarial assumption) would beat the ~2.89% taxable bond cost.',
    taxpayerRisk:
      'Arbitrage Loss & Unbreakable $37.2M/Yr Bill: Calendar year 2022 investment losses reopened an $82.1M projected unfunded pension liability (7/1/2025, OS p. 50)—forcing Quincy to pay BOTH $37.17M/yr on the pension bonds AND ~$9.6M–$16.0M/yr in pension system assessments.',
    riskSeverity: 'High',
    examples: [
      'EMMA Issue P2412896: $432.9M remaining principal ($475.0M original par)',
      '$37.17M locked-in annual POB debt service every year through FY2040',
      'Plus $82.1M projected remaining pension UAAL & $664.8M Net OPEB liability',
    ],
    colorHex: '#f2c150',
  },
  {
    id: 'quincy-center-dif',
    name: 'Quincy Center District Improvement Financing (DIF Bonds + BANs)',
    shortName: 'Quincy Center DIF',
    amountMillions: 355.5,
    sharePercent: 23.0,
    category: 'dif',
    interestType: 'Mixed (Bonds + BANs)',
    avgRatePercent: 4.85,
    maturityHorizon: 'Aug/Oct 2027 Rollover + Bonds to 2046',
    cityRationale:
      'Finances downtown Quincy Center garages, roadways, and redevelopment infrastructure under M.G.L. Ch. 40Q ($326.5M in rolling short-term DIF BANs + $29.0M in long-term DIF bonds, with $350.5M authorized unissued). The City plans to hold DIF notes for up to 10 years before permanent bonding so new downtown tax increments can catch up.',
    taxpayerRisk:
      'Massive Rollover & General Fund Backstop Risk: Over 91% of Quincy’s $355.5M DIF debt ($326.5M) sits in short-term 5.00% coupon BANs maturing in Aug & Oct 2027. All DIF debt carries the City’s full faith and credit—if downtown commercial tax growth lags permanent financing costs, residential taxpayers citywide are on the hook.',
    riskSeverity: 'Critical',
    examples: [
      '$222.95M DIF BANs in July 2026 Series (P2446117, due Aug 13, 2027)',
      '$103.55M DIF IV & DIF V BANs in Sept 2026 Series (P3408283, due Oct 12, 2027)',
      '$29.04M Long-Term DIF Bonds (2017–2025 series, maturing through FY2046)',
    ],
    colorHex: '#2ab7a6',
  },
  {
    id: 'short-term-bans-non-dif',
    name: 'Non-DIF Short-Term Bond Anticipation Notes (Capital BANs)',
    shortName: 'Capital BANs (Non-DIF)',
    amountMillions: 235.5,
    sharePercent: 15.2,
    category: 'short-term-ban',
    interestType: 'Variable / Short-Term Rollover',
    avgRatePercent: 5.0,
    maturityHorizon: 'Due Aug 13 & Oct 12, 2027',
    cityRationale:
      'Short-term construction bridge notes funding active school, public safety, utility, and equipment projects prior to MSBA grant reimbursements and permanent 20- to 30-year bond takeout. Combined with $326.5M of DIF BANs, Quincy’s total short-term BAN portfolio is $562.0M (36.3% of all direct debt).',
    taxpayerRisk:
      'The $562M 60-Day Refinancing Cliff: Total short-term BANs surged +143% from $230.9M (May 2025) to $562.0M (Sept 2026), all maturing within a 60-day window in Aug–Oct 2027 at a 5.00% coupon (2.82%–3.20% yield)—including short-lived vehicles like fire engines, police cruisers, and school buses.',
    riskSeverity: 'Critical',
    examples: [
      'Squantum Elementary School Notes: ~$81.7M across July & Sept 2026 BANs',
      'Public Safety Headquarters Notes: $62.13M ($30.0M July + $32.13M Sept)',
      'Roadways ($20.9M), Sewer/Water ($23.7M), Capital Purchases ($24.0M) & Vehicles',
    ],
    colorHex: '#F1562E',
  },
];

/**
 * Bonded payments in dollars, September 2026 statement pp. 45–46.
 * Pension principal is part of principal. Interest is only reported in aggregate.
 * Annual principal and interest rounding offsets by $1 across the schedule.
 */
export const QUINCY_MATURITY_SCHEDULE: AnnualDebtScheduleRow[] = [
  { fiscalYear: 2027, principal: 59_285_435, pensionPrincipal: 26_625_000, interest: 32_474_430 },
  { fiscalYear: 2028, principal: 58_797_607, pensionPrincipal: 27_070_000, interest: 30_114_122 },
  { fiscalYear: 2029, principal: 59_075_090, pensionPrincipal: 27_580_000, interest: 28_279_705 },
  { fiscalYear: 2030, principal: 60_665_305, pensionPrincipal: 28_140_000, interest: 26_379_908 },
  { fiscalYear: 2031, principal: 62_178_677, pensionPrincipal: 28_745_000, interest: 24_425_114 },
  { fiscalYear: 2032, principal: 61_727_076, pensionPrincipal: 29_400_000, interest: 22_435_729 },
  { fiscalYear: 2033, principal: 62_438_265, pensionPrincipal: 30_100_000, interest: 20_505_991 },
  { fiscalYear: 2034, principal: 61_663_833, pensionPrincipal: 30_860_000, interest: 18_592_125 },
  { fiscalYear: 2035, principal: 60_422_586, pensionPrincipal: 31_675_000, interest: 16_641_069 },
  { fiscalYear: 2036, principal: 61_534_381, pensionPrincipal: 32_555_000, interest: 14_679_618 },
  { fiscalYear: 2037, principal: 63_181_328, pensionPrincipal: 33_495_000, interest: 12_629_417 },
  { fiscalYear: 2038, principal: 63_125_022, pensionPrincipal: 34_495_000, interest: 10_515_600 },
  { fiscalYear: 2039, principal: 61_549_133, pensionPrincipal: 35_540_000, interest: 8_365_496 },
  { fiscalYear: 2040, principal: 58_419_633, pensionPrincipal: 36_620_000, interest: 6_394_028 },
  { fiscalYear: 2041, principal: 19_572_597, pensionPrincipal: 0, interest: 5_029_297 },
  { fiscalYear: 2042, principal: 19_848_137, pensionPrincipal: 0, interest: 4_260_958 },
  { fiscalYear: 2043, principal: 19_824_018, pensionPrincipal: 0, interest: 3_478_305 },
  { fiscalYear: 2044, principal: 14_860_515, pensionPrincipal: 0, interest: 2_728_763 },
  { fiscalYear: 2045, principal: 10_742_016, pensionPrincipal: 0, interest: 2_234_702 },
  { fiscalYear: 2046, principal: 9_542_520, pensionPrincipal: 0, interest: 1_833_803 },
  { fiscalYear: 2047, principal: 7_185_000, pensionPrincipal: 0, interest: 1_474_938 },
  { fiscalYear: 2048, principal: 7_015_000, pensionPrincipal: 0, interest: 1_161_969 },
  { fiscalYear: 2049, principal: 6_585_000, pensionPrincipal: 0, interest: 863_831 },
  { fiscalYear: 2050, principal: 6_550_000, pensionPrincipal: 0, interest: 577_697 },
  { fiscalYear: 2051, principal: 4_165_000, pensionPrincipal: 0, interest: 277_434 },
  { fiscalYear: 2052, principal: 4_350_000, pensionPrincipal: 0, interest: 94_184 },
];

// Massachusetts Division of Local Services. Dollar amounts before rounding.
// See the city-specific state reports linked in PeerComparisonSection.
export const PEER_CITIES_COMPARISON = [
  {
    city: 'Quincy',
    code: '243',
    budget2025: 439_228_150,
    payments2025: 65_938_451,
    longTermDebt2025: 1_011_935_019,
    population2025: 101_727,
    generalSavingsJune2025: 9_163_183,
    availableCashJuly2025: 2_055_909,
    shortTermNotes2022: 229_881_120,
  },
  {
    city: 'Cambridge',
    code: '049',
    budget2025: 1_075_179_382,
    payments2025: 101_389_077,
    longTermDebt2025: 694_347_485,
    population2025: 118_488,
    generalSavingsJune2025: 55_943_345,
    availableCashJuly2025: 184_251_490,
    shortTermNotes2022: 0,
  },
  {
    city: 'Somerville',
    code: '274',
    budget2025: 391_265_310,
    payments2025: 21_706_114,
    longTermDebt2025: 354_632_375,
    population2025: 79_762,
    generalSavingsJune2025: 15_076_122,
    availableCashJuly2025: 23_864_951,
    shortTermNotes2022: 98_162_307,
  },
  {
    city: 'Medford',
    code: '176',
    budget2025: 223_167_117,
    payments2025: 5_396_419,
    longTermDebt2025: 75_777_900,
    population2025: 65_399,
    generalSavingsJune2025: 6_184_679,
    availableCashJuly2025: 21_012_459,
    shortTermNotes2022: 0,
  },
  {
    city: 'Brockton',
    code: '044',
    budget2025: 535_390_167,
    payments2025: 37_771_883,
    longTermDebt2025: 477_717_366,
    population2025: 104_826,
    generalSavingsJune2025: 2_388_136,
    availableCashJuly2025: 18_767_747,
    shortTermNotes2022: 20_298_321,
  },
  {
    city: 'Lynn',
    code: '163',
    budget2025: 537_437_082,
    payments2025: 5_935_572,
    longTermDebt2025: 95_440_000,
    population2025: 100_891,
    generalSavingsJune2025: 5_157_241,
    availableCashJuly2025: 23_715_962,
    shortTermNotes2022: 0,
  },
  {
    city: 'Springfield',
    code: '281',
    budget2025: 957_886_734,
    payments2025: 26_178_264,
    longTermDebt2025: 228_789_000,
    population2025: 154_064,
    generalSavingsJune2025: 74_778_529,
    availableCashJuly2025: 18_614_299,
    shortTermNotes2022: 0,
  },
  {
    city: 'New Bedford',
    code: '201',
    budget2025: 474_201_517,
    payments2025: 9_283_574,
    longTermDebt2025: 290_971_488,
    population2025: 100_682,
    generalSavingsJune2025: 19_594_941,
    availableCashJuly2025: 9_145_448,
    shortTermNotes2022: 37_822_432,
  },
].map((row) => ({
  ...row,
  paymentShare: (row.payments2025 / row.budget2025) * 100,
  perResident: Math.round(row.longTermDebt2025 / row.population2025),
  savings: row.generalSavingsJune2025 + row.availableCashJuly2025,
}));

export const US_TREASURY_BENCHMARKS = {
  presets: [
    {
      id: 'zero-era-2021',
      label: 'Lower rate',
      sublabel: 'When Quincy issued POBs & early BANs',
      tBill1YrRate: 0.15,
      treasury10YrRate: 1.45,
      muniBondRefiRate: 2.15,
      shortTermBanRate: 1.10,
    },
    {
      id: 'current-market',
      label: '4.35% example',
      sublabel: 'Example borrowing rate',
      tBill1YrRate: 4.10,
      treasury10YrRate: 4.25,
      muniBondRefiRate: 4.35,
      shortTermBanRate: 5.00,
    },
    {
      id: 'higher-for-longer',
      label: 'Higher rate',
      sublabel: 'Persistent inflation / AA- spread widening',
      tBill1YrRate: 5.25,
      treasury10YrRate: 5.10,
      muniBondRefiRate: 5.25,
      shortTermBanRate: 5.50,
    },
    {
      id: 'stagflation-shock',
      label: 'Highest example',
      sublabel: 'Severe municipal refinancing squeeze',
      tBill1YrRate: 6.50,
      treasury10YrRate: 6.25,
      muniBondRefiRate: 6.50,
      shortTermBanRate: 6.75,
    },
  ],
  opportunityCostUnitCosts: {
    publicSchoolTeacherSalaryAndBenefits: 92000,
    firefighterPoliceOfficerFullCost: 108000,
    mileOfRoadRepavingCost: 360000,
    elementaryClassroomAnnualBudget: 245000,
  },
  // September 2026 Treasury MTS table 9 and MSPD table 1.
  usNationalDebtComparison: {
    netInterestB: 1051.753969,
    outlaysB: 7395.799983,
    billsB: 7118.145314,
    marketableDebtB: 31834.878443,
    totalPublicDebtB: 40171.825107,
  },
};
