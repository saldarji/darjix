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
  goBondPrincipalM: number;
  goBondInterestM: number;
  pobPrincipalM: number;
  pobInterestM: number;
  difDebtServiceM: number;
  enterpriseDebtServiceM: number;
  shortTermBanMaturityM: number; // Maturing within 12-18 months requiring rollover or bonding
}

export interface PeerCityProfile {
  city:
    | 'Quincy'
    | 'Cambridge'
    | 'Somerville'
    | 'Medford'
    | 'Brockton'
    | 'Lynn'
    | 'Springfield'
    | 'New Bedford';
  peerGroup: 'Subject City' | 'Inner-Core Metro' | 'MA Gateway Cities';
  Archetype: string;
  population: number;
  operatingBudgetM: number;
  totalDirectAndShortTermDebtM: number;
  shortTermBanExposureM: number;
  pobOutstandingM: number;
  annualDebtServiceM: number;
  debtServicePctOfBudget: number;
  debtPerCapita: number;
  debtPctOfEQV: number;
  freeCashAndStabilizationM: number;
  bondRating: string;
  narrativeSummary: string;
  taxpayerTakeaway: string;
}

/**
 * Validated figures from City of Quincy Official Statement Dated September 10, 2026
 * (Issue P3408283, $200,222,182 GO BANs; Direct Debt Summary pp. 44–46, Budget Trends p. 28,
 * Reserves pp. 40–41, Retirement & OPEB pp. 49–53) and July 14, 2026 Official Statement (P2446117).
 */
export const QUINCY_HEADLINE_METRICS = {
  directDebtPrincipalM: 1546.3, // $1,546,306,094 exact ($984,303,173 LT Bonds + $562,002,921 ST BANs)
  totalDebtWithInterestM: 1871.2, // $1,871,227,578 ($1,280.75M Bond P+I + $590.48M BAN P+I)
  authorizedUnissuedM: 691.5, // $691.5M authorized unissued ($532.0M in BANs + $159.5M unissued)
  may2025ReportedBansM: 230.9, // $230,896,416 short-term BANs in City's last May 2025 Debt Overview
  unfundedPensionLiability2007M: 165.2,
  unfundedPensionLiability2021M: 426.7,
  unfundedPensionLiability2025ProjM: 82.1, // Projected 7/1/2025 UAAL after 2022 investment losses (OS p. 50)
  netOpebLiabilityM: 664.8, // $649.8M City + $15.0M Quincy College Net OPEB Liability (OS pp. 52–53)
  population: 101636, // 2020 Federal Census (OS p. 43)
  households: 44800,
  fy2026OperatingBudgetM: 471.2, // $471,202,283 FY26 General Fund budget (OS p. 28)
  fy2026TotalDebtServiceM: 89.1, // $89,072,350 FY26 General Fund debt service (18.90%, OS p. 28)
  fy2027OperatingBudgetM: 492.4, // $492,362,846 approved FY27 General Fund budget (OS p. 28)
  fy2027TotalDebtServiceM: 94.6, // $94,605,923 approved FY27 General Fund debt service (19.21%, OS p. 28)
  annualPobDebtServiceM: 37.17, // $37,169,358 fixed annual POB commitment through FY2040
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
  creditRatingSP: 'AA- (Negative) / SP-1+ Short-Term',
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
      'Issued $475.0M on December 22, 2021 ($574.8M total with interest; $432.9M principal remaining at 6/30/2026) to fund the Quincy Retirement System unfunded liability, betting PRIT/pension market returns (6.75% actuarial assumption) would beat the ~2.89% taxable bond cost.',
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
      'The $562M 60-Day Refinancing Cliff: Total short-term BANs surged +143% from $230.9M (May 2025) to $562.0M (Sept 2026), all maturing within a 60-day window in Aug–Oct 2027 at a 5.00% coupon (~3.0%–3.2% net yield)—including short-lived vehicles like fire engines, police cruisers, and school buses.',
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
 * Validated Official Bonded Debt Service Schedule (FY2027–FY2047) from Pages 45–46 of the
 * September 10, 2026 Official Statement, paired with FY2026 actuals and the exact $562.0M
 * Short-Term BAN Maturity Wall falling due Aug 13 & Oct 12, 2027 (FY2028).
 */
export const QUINCY_MATURITY_SCHEDULE: AnnualDebtScheduleRow[] = [
  { fiscalYear: 2026, goBondPrincipalM: 25.1, goBondInterestM: 16.9, pobPrincipalM: 26.24, pobInterestM: 10.93, difDebtServiceM: 2.49, enterpriseDebtServiceM: 8.91, shortTermBanMaturityM: 0 },
  { fiscalYear: 2027, goBondPrincipalM: 24.46, goBondInterestM: 17.59, pobPrincipalM: 26.63, pobInterestM: 10.54, difDebtServiceM: 2.55, enterpriseDebtServiceM: 9.99, shortTermBanMaturityM: 0 },
  { fiscalYear: 2028, goBondPrincipalM: 23.81, goBondInterestM: 15.92, pobPrincipalM: 27.07, pobInterestM: 10.10, difDebtServiceM: 2.66, enterpriseDebtServiceM: 9.35, shortTermBanMaturityM: 562.0 },
  { fiscalYear: 2029, goBondPrincipalM: 24.29, goBondInterestM: 14.82, pobPrincipalM: 27.58, pobInterestM: 9.59, difDebtServiceM: 2.68, enterpriseDebtServiceM: 8.39, shortTermBanMaturityM: 0 },
  { fiscalYear: 2030, goBondPrincipalM: 25.40, goBondInterestM: 13.68, pobPrincipalM: 28.14, pobInterestM: 9.03, difDebtServiceM: 2.70, enterpriseDebtServiceM: 8.10, shortTermBanMaturityM: 0 },
  { fiscalYear: 2031, goBondPrincipalM: 26.40, goBondInterestM: 12.50, pobPrincipalM: 28.75, pobInterestM: 8.42, difDebtServiceM: 2.71, enterpriseDebtServiceM: 7.82, shortTermBanMaturityM: 0 },
  { fiscalYear: 2032, goBondPrincipalM: 25.43, goBondInterestM: 11.31, pobPrincipalM: 29.40, pobInterestM: 7.77, difDebtServiceM: 2.73, enterpriseDebtServiceM: 7.52, shortTermBanMaturityM: 0 },
  { fiscalYear: 2033, goBondPrincipalM: 25.26, goBondInterestM: 10.22, pobPrincipalM: 30.10, pobInterestM: 7.07, difDebtServiceM: 2.71, enterpriseDebtServiceM: 7.58, shortTermBanMaturityM: 0 },
  { fiscalYear: 2034, goBondPrincipalM: 24.19, goBondInterestM: 9.21, pobPrincipalM: 30.86, pobInterestM: 6.31, difDebtServiceM: 2.71, enterpriseDebtServiceM: 6.98, shortTermBanMaturityM: 0 },
  { fiscalYear: 2035, goBondPrincipalM: 22.51, goBondInterestM: 8.21, pobPrincipalM: 31.68, pobInterestM: 5.49, difDebtServiceM: 2.70, enterpriseDebtServiceM: 6.47, shortTermBanMaturityM: 0 },
  { fiscalYear: 2036, goBondPrincipalM: 22.54, goBondInterestM: 7.26, pobPrincipalM: 32.56, pobInterestM: 4.61, difDebtServiceM: 2.71, enterpriseDebtServiceM: 6.53, shortTermBanMaturityM: 0 },
  { fiscalYear: 2037, goBondPrincipalM: 23.44, goBondInterestM: 6.26, pobPrincipalM: 33.50, pobInterestM: 3.67, difDebtServiceM: 2.70, enterpriseDebtServiceM: 6.24, shortTermBanMaturityM: 0 },
  { fiscalYear: 2038, goBondPrincipalM: 22.84, goBondInterestM: 5.28, pobPrincipalM: 34.50, pobInterestM: 2.67, difDebtServiceM: 2.04, enterpriseDebtServiceM: 6.31, shortTermBanMaturityM: 0 },
  { fiscalYear: 2039, goBondPrincipalM: 20.67, goBondInterestM: 4.35, pobPrincipalM: 35.54, pobInterestM: 1.63, difDebtServiceM: 1.39, enterpriseDebtServiceM: 6.33, shortTermBanMaturityM: 0 },
  { fiscalYear: 2040, goBondPrincipalM: 17.20, goBondInterestM: 3.57, pobPrincipalM: 36.62, pobInterestM: 0.55, difDebtServiceM: 0.71, enterpriseDebtServiceM: 6.16, shortTermBanMaturityM: 0 },
  { fiscalYear: 2041, goBondPrincipalM: 14.81, goBondInterestM: 2.97, pobPrincipalM: 0, pobInterestM: 0, difDebtServiceM: 0.72, enterpriseDebtServiceM: 6.10, shortTermBanMaturityM: 0 },
  { fiscalYear: 2042, goBondPrincipalM: 15.01, goBondInterestM: 2.41, pobPrincipalM: 0, pobInterestM: 0, difDebtServiceM: 0.73, enterpriseDebtServiceM: 5.96, shortTermBanMaturityM: 0 },
  { fiscalYear: 2043, goBondPrincipalM: 15.01, goBondInterestM: 1.84, pobPrincipalM: 0, pobInterestM: 0, difDebtServiceM: 0.55, enterpriseDebtServiceM: 5.90, shortTermBanMaturityM: 0 },
  { fiscalYear: 2044, goBondPrincipalM: 11.06, goBondInterestM: 1.36, pobPrincipalM: 0, pobInterestM: 0, difDebtServiceM: 0.57, enterpriseDebtServiceM: 4.60, shortTermBanMaturityM: 0 },
  { fiscalYear: 2045, goBondPrincipalM: 9.18, goBondInterestM: 1.04, pobPrincipalM: 0, pobInterestM: 0, difDebtServiceM: 0.29, enterpriseDebtServiceM: 2.47, shortTermBanMaturityM: 0 },
  { fiscalYear: 2046, goBondPrincipalM: 8.20, goBondInterestM: 0.79, pobPrincipalM: 0, pobInterestM: 0, difDebtServiceM: 0.30, enterpriseDebtServiceM: 2.09, shortTermBanMaturityM: 0 },
];

export const PEER_CITIES_COMPARISON: PeerCityProfile[] = [
  {
    city: 'Quincy',
    peerGroup: 'Subject City',
    Archetype: 'High-Leverage DIF & Pension Bonding',
    population: 101636,
    operatingBudgetM: 492.4,
    totalDirectAndShortTermDebtM: 1546.3,
    shortTermBanExposureM: 562.0,
    pobOutstandingM: 432.9,
    annualDebtServiceM: 94.6,
    debtServicePctOfBudget: 19.2,
    debtPerCapita: 15214,
    debtPctOfEQV: 6.35,
    freeCashAndStabilizationM: 12.6,
    bondRating: 'AA- (S&P, Negative)',
    narrativeSummary:
      'Per its Sept 2026 Official Statement, Quincy carries $1,546.3M in direct principal ($1.87B with interest), led by $562.0M in short-term BANs ($326.5M DIF + $235.5M capital) and $432.9M in remaining POBs, while General Fund debt service hit $94.6M (19.2% of FY27 budget).',
    taxpayerTakeaway:
      'Highest debt-service bite in the 8-city comparison (19.2% of FY27 budget) and thinnest unrestricted reserve cushion ($12.6M Free Cash + General Stabilization vs. $562.0M in short-term BANs).',
  },
  {
    city: 'Cambridge',
    peerGroup: 'Inner-Core Metro',
    Archetype: 'AAA Biotech Commercial Fortress',
    population: 118488,
    operatingBudgetM: 926.0,
    totalDirectAndShortTermDebtM: 615.0,
    shortTermBanExposureM: 45.0,
    pobOutstandingM: 0.0,
    annualDebtServiceM: 84.5,
    debtServicePctOfBudget: 9.1,
    debtPerCapita: 5190,
    debtPctOfEQV: 0.89,
    freeCashAndStabilizationM: 295.0,
    bondRating: 'AAA (S&P / Moody’s / Fitch)',
    narrativeSummary:
      'Backed by Kendall Square’s massive commercial and lab property tax base, Cambridge funds major capital projects with a mix of pay-as-you-go cash and 10-year rapid-paydown bonds, with zero Pension Obligation Bonds.',
    taxpayerTakeaway:
      'Spends less than half as much of its budget on debt service (9.1% vs. Quincy’s 19.2%) while holding >20x more in Free Cash & Stabilization reserves.',
  },
  {
    city: 'Somerville',
    peerGroup: 'Inner-Core Metro',
    Archetype: 'Managed Transit & School Expansion',
    population: 81045,
    operatingBudgetM: 362.0,
    totalDirectAndShortTermDebtM: 438.0,
    shortTermBanExposureM: 68.0,
    pobOutstandingM: 0.0,
    annualDebtServiceM: 36.8,
    debtServicePctOfBudget: 10.2,
    debtPerCapita: 5404,
    debtPctOfEQV: 1.92,
    freeCashAndStabilizationM: 74.0,
    bondRating: 'AA+ (S&P)',
    narrativeSummary:
      'Absorbed major capital investments (Somerville High School, Green Line Extension contribution, Union Square infrastructure) by pairing targeted stabilization funds with voter-approved debt exclusions.',
    taxpayerTakeaway:
      'Despite rapid urban transformation similar to Quincy, Somerville kept per-capita debt at ~1/3 of Quincy’s level and avoided pension bonds.',
  },
  {
    city: 'Medford',
    peerGroup: 'Inner-Core Metro',
    Archetype: 'Historically Debt-Averse / Infrastructure Catch-Up',
    population: 59659,
    operatingBudgetM: 212.0,
    totalDirectAndShortTermDebtM: 84.0,
    shortTermBanExposureM: 14.0,
    pobOutstandingM: 0.0,
    annualDebtServiceM: 9.1,
    debtServicePctOfBudget: 4.3,
    debtPerCapita: 1408,
    debtPctOfEQV: 0.68,
    freeCashAndStabilizationM: 31.0,
    bondRating: 'AA+ (S&P)',
    narrativeSummary:
      'Represents the opposite end of the municipal spectrum: decades of minimal borrowing kept debt service under 5% of the budget, but left deferred maintenance in schools, fire stations, and roads.',
    taxpayerTakeaway:
      'Illustrates the trade-off of under-borrowing: low financial debt on paper, but high physical "infrastructure debt" now requiring Prop 2½ overrides.',
  },
  {
    city: 'Brockton',
    peerGroup: 'MA Gateway Cities',
    Archetype: 'Fellow POB Issuer Under Budget Strain',
    population: 105643,
    operatingBudgetM: 480.5,
    totalDirectAndShortTermDebtM: 485.0,
    shortTermBanExposureM: 28.0,
    pobOutstandingM: 300.0,
    annualDebtServiceM: 33.6,
    debtServicePctOfBudget: 7.0,
    debtPerCapita: 4591,
    debtPctOfEQV: 3.85,
    freeCashAndStabilizationM: 24.5,
    bondRating: 'AA- (S&P, Stable)',
    narrativeSummary:
      'Like Quincy, Brockton issued a major Pension Obligation Bond ($300M in 2021 plus a ~$59M follow-on authorization) and operates on a nearly identical ~$480M–$490M budget scale, though it relies far less on short-term BANs.',
    taxpayerTakeaway:
      'Closest structural peer to Quincy on pension bonding—yet Brockton’s debt per capita ($4,591) is under 1/3 of Quincy’s ($15,214).',
  },
  {
    city: 'Lynn',
    peerGroup: 'MA Gateway Cities',
    Archetype: 'Post-Oversight Fiscal Turnaround (~102k Twin)',
    population: 102300,
    operatingBudgetM: 517.3,
    totalDirectAndShortTermDebtM: 108.0,
    shortTermBanExposureM: 15.0,
    pobOutstandingM: 0.0,
    annualDebtServiceM: 14.5,
    debtServicePctOfBudget: 2.8,
    debtPerCapita: 1056,
    debtPctOfEQV: 0.95,
    freeCashAndStabilizationM: 35.0,
    bondRating: 'AA / A1 (Moody’s)',
    narrativeSummary:
      'Nearly identical in population to Quincy (~102,300 vs. 101,636) with a $517.3M operating budget. After exiting state fiscal oversight, Lynn paid off deficit bonds and rebuilt ~$35M in reserves before new school borrowing.',
    taxpayerTakeaway:
      'Carries ~1/14th of Quincy’s direct debt principal ($108M vs. $1,546M) and spends just 2.8% of its operating budget on debt service.',
  },
  {
    city: 'Springfield',
    peerGroup: 'MA Gateway Cities',
    Archetype: 'Large-Scale Discipline & Reserve Builder',
    population: 154702,
    operatingBudgetM: 928.7,
    totalDirectAndShortTermDebtM: 235.0,
    shortTermBanExposureM: 12.0,
    pobOutstandingM: 0.0,
    annualDebtServiceM: 22.3,
    debtServicePctOfBudget: 2.4,
    debtPerCapita: 1519,
    debtPctOfEQV: 1.70,
    freeCashAndStabilizationM: 90.3,
    bondRating: 'AA- (S&P, Stable)',
    narrativeSummary:
      'Massachusetts’ 3rd-largest city operates a $928.7M budget—nearly double Quincy’s—while keeping permanent GO principal modest (~$235M) on a declining debt curve and balancing 10 straight budgets without tapping reserves.',
    taxpayerTakeaway:
      'With 52% more residents than Quincy, Springfield holds 7x more in stabilization & free cash ($90.3M vs. $12.6M) while spending just 2.4% of its budget on debt service.',
  },
  {
    city: 'New Bedford',
    peerGroup: 'MA Gateway Cities',
    Archetype: 'Low-Bonding Budget Twin (Unfunded OPEB Trade-Off)',
    population: 101834,
    operatingBudgetM: 478.7,
    totalDirectAndShortTermDebtM: 185.0,
    shortTermBanExposureM: 40.8,
    pobOutstandingM: 0.0,
    annualDebtServiceM: 12.7,
    debtServicePctOfBudget: 2.7,
    debtPerCapita: 1817,
    debtPctOfEQV: 1.65,
    freeCashAndStabilizationM: 26.0,
    bondRating: 'AA- (S&P) / AA+ Enhanced',
    narrativeSummary:
      'Almost an exact population and general-fund twin to Quincy (101,834 residents; $478.7M General Fund), New Bedford caps debt service well below its 10% ceiling (~$12.7M/yr) while carrying unfunded pension ($387M) and OPEB ($500M) liabilities rather than issuing POBs.',
    taxpayerTakeaway:
      'Demonstrates the POB contrast: New Bedford keeps bonded debt service at 2.7% of its budget (~$12.7M vs. Quincy’s $94.6M), leaving pension/OPEB costs on an actuarial schedule instead of rigid bond payments.',
  },
];

export const US_TREASURY_BENCHMARKS = {
  presets: [
    {
      id: 'zero-era-2021',
      label: '2021 Zero-Rate Era',
      sublabel: 'When Quincy issued POBs & early BANs',
      tBill1YrRate: 0.15,
      treasury10YrRate: 1.45,
      muniBondRefiRate: 2.15,
      shortTermBanRate: 1.10,
    },
    {
      id: 'current-market',
      label: '2026 Muni AA- Market',
      sublabel: 'Matches Quincy’s 2025–2026 bond & BAN yields',
      tBill1YrRate: 4.10,
      treasury10YrRate: 4.25,
      muniBondRefiRate: 4.35,
      shortTermBanRate: 5.00,
    },
    {
      id: 'higher-for-longer',
      label: 'Higher-for-Longer Stress',
      sublabel: 'Persistent inflation / AA- spread widening',
      tBill1YrRate: 5.25,
      treasury10YrRate: 5.10,
      muniBondRefiRate: 5.25,
      shortTermBanRate: 5.50,
    },
    {
      id: 'stagflation-shock',
      label: '1980s / Stagflation Shock',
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
  usNationalDebtComparison: {
    usTotalPublicDebtTrillions: 36.2,
    usPopulationMillions: 336.5,
    usDebtPerCapita: 107578,
    usFederalOutlaysTrillions: 6.9,
    usFederalRevenueTrillions: 4.92,
    usDebtToRevenueRatio: 7.36,
    usNetInterestBillions: 1120,
    usInterestPctOfOutlays: 16.2,
    usShortTermTBillSharePct: 31.8,
    quincyInterestAndPrincipalPctOfBudget: 19.2, // $94.6M / $492.4M approved FY2027 General Fund budget
    quincyUnfundedBanPlusDebtSchedulePct: 24.0, // Pro-forma once $562.0M BANs are permanently amortized
    quincyShortTermBanSharePct: 36.3, // $562.0M BANs / $1,546.3M Total Direct Principal Debt
    quincyDebtToRevenueRatio: 3.14, // $1,546.3M / $492.4M General Fund budget
  },
};
