// ─── PLATFORM DEFINITIONS ─────────────────────────────────────────────────────
export const PLATFORMS = {
  takealot: {
    id: 'takealot',
    name: 'Takealot TFS',
    shortName: 'Takealot',
    color: '#1DB954',
    ratePerDrop: 45,
    defaultDropsPerDay: 0,
    maxDropsPerDay: 22,
    description: 'Parcel delivery via Takealot Fulfillment Services',
    icon: '📦',
    tip: 'Takealot pays around R45 per drop and pushes consistent morning volume. It\'s the steadiest anchor for a new fleet.',
  },
  uberConnect: {
    id: 'uberConnect',
    name: 'Uber Connect',
    shortName: 'Uber Connect',
    color: '#3B9EFF',
    ratePerDrop: 35,
    defaultDropsPerDay: 0,
    maxDropsPerDay: 12,
    description: 'Same-day parcel delivery through the Uber app',
    icon: '🔗',
    tip: 'Uber Connect sits between food delivery and full courier work. Good for filling the mid-morning lull.',
  },
  uberEats: {
    id: 'uberEats',
    name: 'Uber Eats',
    shortName: 'Uber Eats',
    color: '#06C167',
    ratePerDrop: 28,
    defaultDropsPerDay: 0,
    maxDropsPerDay: 14,
    description: 'Food delivery — strongest from 11:00 to 14:00',
    icon: '🍱',
    tip: 'Lower per-trip rate but high volume during the lunch window. Best paired with a parcel platform in the mornings.',
  },
  mrD: {
    id: 'mrD',
    name: 'Mr D Food',
    shortName: 'Mr D',
    color: '#FF5A00',
    ratePerDrop: 26,
    defaultDropsPerDay: 0,
    maxDropsPerDay: 12,
    description: 'Food delivery — strong township and suburban reach',
    icon: '🛵',
    tip: 'Mr D has strong demand in Soweto and Lenasia corridors. Stacks well with Uber Eats to fill the lunch peak.',
  },
  buffalo: {
    id: 'buffalo',
    name: 'Buffalo Logistics',
    shortName: 'Buffalo',
    color: '#9B59B6',
    ratePerDrop: 42,
    defaultDropsPerDay: 0,
    maxDropsPerDay: 18,
    description: 'SHEIN & Temu cross-dock parcel delivery',
    icon: '🏭',
    tip: 'Buffalo handles the SHEIN and Temu overflow. Contracted volume, competitive rates, and predictable daily manifests.',
  },
}

// ─── COST CONSTANTS ────────────────────────────────────────────────────────────
export const COSTS = {
  rtbMonthly: 5950,        // Rent-to-Buy all-in (vehicle insurance + maintenance included)
  rtbDeposit: 6750,        // Security deposit per vehicle
  otrFee: 1564,            // On-the-road fee per vehicle — once-off
  driverSalary: 6500,      // Temporary pilot driver — per month
  driverData: 300,         // Data allowance per driver
  charging: 1500,          // GridCars / SavSavvy charging per vehicle per month
  cargoInsurance: 450,     // Goods-in-transit cover per vehicle
  gps: 200,                // Route tracking per vehicle
  roadside: 164,           // Roadside recovery per vehicle
  depotContribution: 2000, // Soweto depot — shared monthly cost
  vehicleWrap: 1500,       // Branding wrap per vehicle — once-off
  legalAdmin: 4000,        // Licensing, compliance, contingency — once-off
}

export const WRAP_REVENUE_PER_SCOOTER = 500  // R/month from side and rear panel advertising
export const ACTIVE_DAYS_PER_MONTH = 26      // Conservative — allows for rest days and weather

// ─── LOAN CONSTANTS ────────────────────────────────────────────────────────────
export const LOAN = {
  amount: 65000,
  minAmount: 36000,
  interestRate: 0.15,   // 15% per annum
}

// ─── SCENARIO PRESETS ─────────────────────────────────────────────────────────
// Presets start blank too — but show realistic "what if" scenarios
export const PRESETS = [
  {
    id: 'blank',
    name: 'Start Fresh',
    description: '1 scooter · all platforms off · build your own',
    badge: 'Blank Slate',
    badgeColor: 'muted',
    scooters: 1,
    platforms: { takealot: false, uberConnect: false, uberEats: false, mrD: false, buffalo: false },
    volumes: { takealot: 0, uberConnect: 0, uberEats: 0, mrD: 0, buffalo: 0 },
    wrapAdvertising: false,
    loanMonths: 24,
  },
  {
    id: 'pilot',
    name: 'Confirmed Pilot',
    description: '2 scooters · Takealot + Uber mix · no wraps',
    badge: 'Current Plan',
    badgeColor: 'vivid',
    scooters: 2,
    platforms: { takealot: true, uberConnect: true, uberEats: true, mrD: false, buffalo: false },
    volumes: { takealot: 12, uberConnect: 4, uberEats: 4, mrD: 0, buffalo: 0 },
    wrapAdvertising: false,
    loanMonths: 24,
  },
  {
    id: 'pilotFull',
    name: 'Pilot + Wraps',
    description: '2 scooters · all food and parcel streams on',
    badge: 'Optimised',
    badgeColor: 'gold',
    scooters: 2,
    platforms: { takealot: true, uberConnect: true, uberEats: true, mrD: true, buffalo: false },
    volumes: { takealot: 12, uberConnect: 4, uberEats: 4, mrD: 3, buffalo: 0 },
    wrapAdvertising: true,
    loanMonths: 24,
  },
  {
    id: 'buffalo',
    name: 'Buffalo Focus',
    description: '5 scooters · SHEIN/Temu volume contracts only',
    badge: 'High Volume',
    badgeColor: 'pine',
    scooters: 5,
    platforms: { takealot: false, uberConnect: false, uberEats: false, mrD: false, buffalo: true },
    volumes: { takealot: 0, uberConnect: 0, uberEats: 0, mrD: 0, buffalo: 15 },
    wrapAdvertising: true,
    loanMonths: 24,
  },
  {
    id: 'phase2',
    name: 'Phase 2 Scale',
    description: '10 scooters · every platform · full wrap revenue',
    badge: 'Expansion',
    badgeColor: 'blue',
    scooters: 10,
    platforms: { takealot: true, uberConnect: true, uberEats: true, mrD: true, buffalo: true },
    volumes: { takealot: 13, uberConnect: 4, uberEats: 4, mrD: 3, buffalo: 8 },
    wrapAdvertising: true,
    loanMonths: 24,
  },
]

// ─── CORE MODEL TYPES ─────────────────────────────────────────────────────────
export interface ScenarioInputs {
  scooters: number
  platforms: Record<string, boolean>
  volumes: Record<string, number>
  wrapAdvertising: boolean
  loanAmount: number
  loanMonths: number
}

export interface MonthlyModel {
  platformRevenue: Record<string, number>
  totalPlatformRevenue: number
  wrapRevenue: number
  grossRevenue: number
  vehicleCosts: number
  driverCosts: number
  chargingCosts: number
  insuranceCosts: number
  gpsCosts: number
  roadsideCosts: number
  depotCosts: number
  totalVariableCosts: number
  loanRepayment: number
  totalAllInCosts: number
  operatingSurplus: number
  netSurplus: number
  grossMarginPct: number
  netMarginPct: number
  revenuePerScooter: number
  costPerScooter: number
  breakEvenRevenue: number
  utilizationPct: number
}

export interface ScenarioResult {
  monthly: MonthlyModel
  sixMonth: {
    months: Array<{ month: string; revenue: number; costs: number; net: number; cash: number }>
    totalRevenue: number
    totalCosts: number
    totalSurplus: number
    breakEvenMonth: number | null
    cashAtClose: number
  }
  setup: {
    deposits: number
    otrFees: number
    wraps: number
    legalAdmin: number
    workingCapital: number
    totalAsk: number
  }
  loan: {
    monthly: { repayment: number; totalRepaid: number; interest: number }
    lumpSum12: { repaid: number; interest: number }
    lumpSum24: { repaid: number; interest: number }
    revenueShare: { annualShare: number; cap: number; yearsToPayoff: number }
  }
  viability: {
    isViable: boolean
    isBreakEven: boolean
    isProfitable: boolean
    riskLevel: 'low' | 'medium' | 'high' | 'critical'
    utilizationNeeded: number
    message: string
    hint: string
  }
}

// ─── LOAN CALCULATOR ──────────────────────────────────────────────────────────
function monthlyLoan(principal: number, annualRate: number, months: number): number {
  if (months === 0 || principal === 0) return 0
  const r = annualRate / 12
  return principal * (r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1)
}

// ─── MAIN CALCULATOR ──────────────────────────────────────────────────────────
export function calculateScenario(inputs: ScenarioInputs): ScenarioResult {
  const { scooters, platforms, volumes, wrapAdvertising, loanAmount, loanMonths } = inputs

  // ── Revenue ────────────────────────────────────────────────────────────────
  const platformRevenue: Record<string, number> = {}
  let totalPlatformRevenue = 0

  Object.keys(PLATFORMS).forEach(id => {
    if (platforms[id] && volumes[id] > 0) {
      const p = PLATFORMS[id as keyof typeof PLATFORMS]
      const rev = p.ratePerDrop * volumes[id] * ACTIVE_DAYS_PER_MONTH * scooters
      platformRevenue[id] = rev
      totalPlatformRevenue += rev
    } else {
      platformRevenue[id] = 0
    }
  })

  const wrapRevenue = wrapAdvertising ? WRAP_REVENUE_PER_SCOOTER * scooters : 0
  const grossRevenue = totalPlatformRevenue + wrapRevenue

  // ── Costs ──────────────────────────────────────────────────────────────────
  const vehicleCosts    = COSTS.rtbMonthly * scooters
  const driverCosts     = (COSTS.driverSalary + COSTS.driverData) * scooters
  const chargingCosts   = COSTS.charging * scooters
  const insuranceCosts  = COSTS.cargoInsurance * scooters
  const gpsCosts        = COSTS.gps * scooters
  const roadsideCosts   = COSTS.roadside * scooters
  const depotCosts      = COSTS.depotContribution
  const totalVariableCosts = vehicleCosts + driverCosts + chargingCosts + insuranceCosts + gpsCosts + roadsideCosts + depotCosts
  const loanRepayment   = monthlyLoan(loanAmount, LOAN.interestRate, loanMonths)
  const totalAllInCosts = totalVariableCosts + loanRepayment

  // ── Profitability ──────────────────────────────────────────────────────────
  const operatingSurplus = grossRevenue - totalVariableCosts
  const netSurplus       = grossRevenue - totalAllInCosts
  const grossMarginPct   = grossRevenue > 0 ? (operatingSurplus / grossRevenue) * 100 : 0
  const netMarginPct     = grossRevenue > 0 ? (netSurplus / grossRevenue) * 100 : 0
  const revenuePerScooter = scooters > 0 ? grossRevenue / scooters : 0
  const costPerScooter    = scooters > 0 ? totalVariableCosts / scooters : 0
  const breakEvenRevenue  = totalVariableCosts + loanRepayment

  // Max theoretical revenue per scooter with current platforms on
  const maxDailyRevPerScooter = Object.keys(PLATFORMS).reduce((acc, id) => {
    if (!platforms[id]) return acc
    const p = PLATFORMS[id as keyof typeof PLATFORMS]
    return acc + p.ratePerDrop * p.maxDropsPerDay
  }, 0)
  const maxMonthlyRevPerScooter = maxDailyRevPerScooter * ACTIVE_DAYS_PER_MONTH
  const utilizationPct = maxMonthlyRevPerScooter > 0
    ? Math.min((revenuePerScooter / maxMonthlyRevPerScooter) * 100, 100)
    : 0

  const utilizationNeeded = maxMonthlyRevPerScooter > 0 && scooters > 0
    ? Math.min((breakEvenRevenue / scooters / maxMonthlyRevPerScooter) * 100, 999)
    : 999

  // ── Viability message ──────────────────────────────────────────────────────
  let riskLevel: 'low' | 'medium' | 'high' | 'critical' = 'low'
  let message = ''
  let hint = ''

  const noPlatforms = Object.values(platforms).every(v => !v)
  const hasVolume = Object.keys(platforms).some(id => platforms[id] && volumes[id] > 0)

  if (noPlatforms || !hasVolume) {
    riskLevel = 'critical'
    message = 'No revenue yet — this is your blank canvas.'
    hint = 'Switch on a platform below and drag the volume slider to see what one scooter can earn.'
  } else if (netSurplus < -totalAllInCosts * 0.5) {
    riskLevel = 'critical'
    message = `Revenue is covering less than half your costs right now. You need more volume or more platforms.`
    hint = `Try adding Uber Connect alongside Takealot — the two together can cover costs with around 16 jobs a day.`
  } else if (netSurplus < 0) {
    riskLevel = 'high'
    message = `You're close — about ${fmtRand(Math.abs(netSurplus))} short of break-even each month.`
    hint = utilizationNeeded < 100
      ? `You need ${utilizationNeeded.toFixed(0)}% of your platform capacity to break even. That's realistic.`
      : `Add another platform or push volume a little higher on the ones you have on.`
  } else if (netMarginPct < 10) {
    riskLevel = 'medium'
    message = `You're profitable — ${fmtPct(netMarginPct)} net margin. Solid but lean.`
    hint = `A few more drops a day or switching on wrap advertising would add meaningful cushion here.`
  } else if (netMarginPct < 20) {
    riskLevel = 'medium'
    message = `Good shape — ${fmtPct(netMarginPct)} net margin and covering everything.`
    hint = `Adding a second scooter now would scale profit without a big jump in fixed costs.`
  } else {
    riskLevel = 'low'
    message = `Strong — ${fmtPct(netMarginPct)} net margin with ${activePlatformCount(platforms)} platform${activePlatformCount(platforms) !== 1 ? 's' : ''} running.`
    hint = `This model holds up well. The next move is more scooters or adding Buffalo Logistics for volume contracts.`
  }

  const monthly: MonthlyModel = {
    platformRevenue, totalPlatformRevenue, wrapRevenue, grossRevenue,
    vehicleCosts, driverCosts, chargingCosts, insuranceCosts, gpsCosts, roadsideCosts, depotCosts,
    totalVariableCosts, loanRepayment, totalAllInCosts,
    operatingSurplus, netSurplus, grossMarginPct, netMarginPct,
    revenuePerScooter, costPerScooter, breakEvenRevenue, utilizationPct,
  }

  // ── Six-month projection ───────────────────────────────────────────────────
  const rampFactors = [0.40, 0.70, 0.90, 1.00, 1.00, 1.00]
  const monthNames  = ['Jul 2026', 'Aug 2026', 'Sep 2026', 'Oct 2026', 'Nov 2026', 'Dec 2026']

  const upfrontCosts = COSTS.rtbDeposit * scooters + COSTS.otrFee * scooters + COSTS.vehicleWrap * scooters + COSTS.legalAdmin
  const workingCapital = Math.max(loanAmount - upfrontCosts, 0)

  const setup = {
    deposits: COSTS.rtbDeposit * scooters,
    otrFees: COSTS.otrFee * scooters,
    wraps: COSTS.vehicleWrap * scooters,
    legalAdmin: COSTS.legalAdmin,
    workingCapital,
    totalAsk: loanAmount,
  }

  let cash = workingCapital
  let totalRev = 0, totalCosts = 0
  let breakEvenMonth: number | null = null

  const months = rampFactors.map((ramp, i) => {
    const rev  = Math.round(grossRevenue * ramp)
    const cost = Math.round(totalAllInCosts)
    const net  = rev - cost
    cash += net
    totalRev   += rev
    totalCosts += cost
    if (net >= 0 && breakEvenMonth === null) breakEvenMonth = i + 1
    return { month: monthNames[i], revenue: rev, costs: cost, net, cash: Math.max(0, cash) }
  })

  const cashAtClose   = Math.max(0, cash)
  const totalSurplus  = totalRev - totalCosts

  // ── Loan schedules ─────────────────────────────────────────────────────────
  const m24Repayment = monthlyLoan(loanAmount, LOAN.interestRate, 24)
  const lumpSum12    = loanAmount * (1 + LOAN.interestRate)
  const lumpSum24    = loanAmount * Math.pow(1 + LOAN.interestRate, 2)

  const annualNetProfit = Math.max(0, operatingSurplus * 12)
  const annualShare     = annualNetProfit * 0.25
  const cap             = loanAmount * 1.4
  const yearsToPayoff   = annualShare > 0 ? Math.ceil(cap / annualShare) : 99

  const loan = {
    monthly: {
      repayment:   Math.round(m24Repayment),
      totalRepaid: Math.round(m24Repayment * loanMonths),
      interest:    Math.round(m24Repayment * loanMonths - loanAmount),
    },
    lumpSum12: { repaid: Math.round(lumpSum12), interest: Math.round(lumpSum12 - loanAmount) },
    lumpSum24: { repaid: Math.round(lumpSum24), interest: Math.round(lumpSum24 - loanAmount) },
    revenueShare: { annualShare: Math.round(annualShare), cap: Math.round(cap), yearsToPayoff },
  }

  const viability = {
    isViable:       netSurplus > -totalAllInCosts * 0.3,
    isBreakEven:    netSurplus >= 0,
    isProfitable:   netSurplus > 0 && netMarginPct > 5,
    riskLevel,
    utilizationNeeded,
    message,
    hint,
  }

  return { monthly, sixMonth: { months, totalRevenue: totalRev, totalCosts, totalSurplus, breakEvenMonth, cashAtClose }, setup, loan, viability }
}

function activePlatformCount(platforms: Record<string, boolean>): number {
  return Object.values(platforms).filter(Boolean).length
}

// ─── FORMAT HELPERS ────────────────────────────────────────────────────────────
export function fmtRand(n: number, compact = false): string {
  if (compact) {
    if (Math.abs(n) >= 1_000_000) return `R${(n / 1_000_000).toFixed(1)}M`
    if (Math.abs(n) >= 1_000)     return `R${(n / 1_000).toFixed(0)}K`
  }
  const sign = n < 0 ? '-' : ''
  return `${sign}R${Math.abs(Math.round(n)).toLocaleString('en-ZA')}`
}

export function fmtPct(n: number): string {
  return `${n >= 0 ? '' : ''}${n.toFixed(1)}%`
}
