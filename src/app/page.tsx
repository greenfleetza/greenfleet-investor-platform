'use client'
import { useState, useCallback, useMemo } from 'react'
import {
  PLATFORMS, PRESETS, WRAP_REVENUE_PER_SCOOTER, calculateScenario, fmtRand, fmtPct,
  ScenarioInputs, LOAN, COSTS,
} from './data'
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
  PieChart, Pie, Cell,
} from 'recharts'

// ─── COLOUR TOKENS ────────────────────────────────────────────────────────────
const C = {
  vivid:    '#1DB954',
  gold:     '#F4B942',
  red:      '#F87171',
  blue:     '#60A5FA',
  purple:   '#A78BFA',
  mint:     '#A8E6C3',
  pine:     '#145C40',
  forest:   '#0B3D2E',
  ink:      '#0A1F14',
  pale:     '#E8F8EF',
  coal:     '#111F17',
  charcoal: '#1A2E24',
  muted:    '#6B8F7A',
}

// ─── TABS ─────────────────────────────────────────────────────────────────────
const TABS = [
  { id: 'model',    label: 'Build Your Model', icon: '⚡' },
  { id: 'pitch',    label: 'Pitch Deck',        icon: '📊' },
  { id: 'business', label: 'Business Plan',     icon: '📋' },
  { id: 'investor', label: 'Investor Proposal', icon: '💼' },
]

// ─── SHARED SMALL COMPONENTS ──────────────────────────────────────────────────
function MetricCard({
  label, value, sub, color = C.vivid, glow = false,
}: { label: string; value: string; sub?: string; color?: string; glow?: boolean }) {
  return (
    <div
      className="rounded-xl p-4 flex flex-col gap-1 transition-all"
      style={{ background: C.coal, border: `1px solid ${color}22`, boxShadow: glow ? `0 0 28px ${color}18` : 'none' }}
    >
      <div className="text-xs font-semibold uppercase tracking-widest" style={{ color: C.muted }}>
        {label}
      </div>
      <div className="text-2xl font-black leading-none" style={{ color }}>
        {value}
      </div>
      {sub && <div className="text-xs mt-0.5" style={{ color: C.muted }}>{sub}</div>}
    </div>
  )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="h-px flex-1" style={{ background: `linear-gradient(to right, ${C.vivid}55, transparent)` }} />
      <h3 className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: C.vivid }}>
        {children}
      </h3>
      <div className="h-px flex-1" style={{ background: `linear-gradient(to left, ${C.vivid}55, transparent)` }} />
    </div>
  )
}

function RiskBadge({ level }: { level: 'low' | 'medium' | 'high' | 'critical' }) {
  const map = {
    low:      { label: '✓ Looking good',  bg: '#0B3D2E', text: '#1DB954', border: '#1DB954' },
    medium:   { label: '⚠ Watch margins', bg: '#2A1A05', text: '#F4B942', border: '#F4B942' },
    high:     { label: '↑ Needs more volume', bg: '#2A0A0A', text: '#F87171', border: '#F87171' },
    critical: { label: '○ No revenue yet',   bg: '#1A1A1A', text: '#999999', border: '#444444' },
  }
  const s = map[level]
  return (
    <span
      className="text-xs font-bold px-3 py-1.5 rounded-full"
      style={{ background: s.bg, color: s.text, border: `1px solid ${s.border}` }}
    >
      {s.label}
    </span>
  )
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div
      className="rounded-xl p-3 text-sm shadow-2xl"
      style={{ background: '#0A1F14', border: `1px solid ${C.vivid}44` }}
    >
      <div className="font-bold mb-2 text-white">{label}</div>
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex items-center gap-2 mb-0.5">
          <span style={{ color: p.color }}>■</span>
          <span style={{ color: C.mint }}>{p.name}:</span>
          <span className="font-semibold text-white">{fmtRand(p.value)}</span>
        </div>
      ))}
    </div>
  )
}

// ─── EMPTY STATE ──────────────────────────────────────────────────────────────
function EmptyState({ message }: { message: string }) {
  return (
    <div
      className="flex flex-col items-center justify-center h-48 rounded-xl gap-3 text-center px-6"
      style={{ background: '#0A1A10', border: `1px dashed ${C.vivid}33` }}
    >
      <div className="text-3xl">🛵</div>
      <div className="text-sm font-semibold" style={{ color: C.muted }}>
        {message}
      </div>
    </div>
  )
}

// ─── PITCH DECK SLIDES ────────────────────────────────────────────────────────
const SLIDES = [
  {
    id: 1,
    title: 'GreenFleet SA',
    content: (
      <div className="flex flex-col items-center justify-center h-full text-center gap-6 py-8">
        <div>
          <div className="text-6xl font-black tracking-tight leading-none">
            <span className="text-white">GREEN</span>
            <br />
            <span style={{ color: C.vivid }}>FLEET</span>
          </div>
          <div
            className="text-base font-semibold mt-3 tracking-widest uppercase"
            style={{ color: C.mint }}
          >
            South Africa (Pty) Ltd
          </div>
        </div>
        <div className="text-lg" style={{ color: C.mint }}>
          Clean Energy Last-Mile Delivery
        </div>
        <div className="text-sm max-w-sm" style={{ color: C.muted }}>
          Two Scooter Atlas electric three-wheelers. Soweto depot.
          Launching 1 July 2026. R65,000 loan — no equity.
        </div>
        <div className="flex flex-wrap gap-2 justify-center">
          {['⚡ Electric', '🏘️ Soweto', '📦 R65K Loan', '🌱 Zero Emissions'].map(t => (
            <span
              key={t}
              className="text-xs px-3 py-1.5 rounded-full"
              style={{ background: '#145C4033', border: `1px solid ${C.vivid}44`, color: C.mint }}
            >
              {t}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 w-full max-w-xs">
          {[
            ['R65,000', 'Loan Ask'],
            ['15% p.a.',  'Interest Rate'],
            ['6 Months',  'Pilot Duration'],
            ['Month 2',   'First Profit'],
          ].map(([v, l]) => (
            <div key={l} className="rounded-xl p-3 text-center" style={{ background: C.pine }}>
              <div className="text-xl font-black" style={{ color: C.vivid }}>{v}</div>
              <div className="text-xs mt-1" style={{ color: C.mint }}>{l}</div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 2,
    title: 'The Problem',
    content: (
      <div className="py-4 flex flex-col gap-4">
        <h2 className="text-2xl font-black text-white leading-tight">
          SA's last-mile delivery still runs on petrol and gig work
        </h2>
        <div className="grid gap-3">
          {[
            {
              icon: '🔥',
              title: 'Fuel costs are eating margins',
              body: 'Petrol couriers pay R3–R5 per kilometre. SA fuel prices have climbed 45% over five years and there is no way to hedge it — every increase quietly eats into profit.',
              stat: '45%',
              statLine: 'fuel price rise in 5 years',
              color: '#DC2626',
              bg: '#2A0505',
            },
            {
              icon: '👥',
              title: 'Half a million riders with no safety net',
              body: 'Delivery riders earn R4–6K a month with no UIF, no COIDA, no sick pay. When drivers have no stability, turnover is high and SLA failures follow.',
              stat: '500K+',
              statLine: 'gig riders, no employment rights',
              color: '#3B9EFF',
              bg: '#050A2A',
            },
            {
              icon: '🏘️',
              title: 'R40 billion sitting untouched',
              body: "Soweto alone has a retail economy worth over R40 billion a year. There are 22,500+ spaza shops across Gauteng. And right now, there is not a single EV last-mile operator serving any of it.",
              stat: 'R40B+',
              statLine: 'Soweto retail — no EV delivery',
              color: '#9B59B6',
              bg: '#1A052A',
            },
          ].map(c => (
            <div
              key={c.title}
              className="rounded-xl overflow-hidden flex"
              style={{ background: c.bg, border: `1px solid ${c.color}33` }}
            >
              <div className="p-3 flex-1">
                <div className="text-sm font-bold text-white mb-1">
                  {c.icon} {c.title}
                </div>
                <div className="text-xs leading-relaxed" style={{ color: '#9BBBA0' }}>
                  {c.body}
                </div>
              </div>
              <div
                className="flex flex-col items-center justify-center px-4 min-w-[82px]"
                style={{ background: c.color }}
              >
                <div className="text-xl font-black text-white">{c.stat}</div>
                <div className="text-xs text-center text-white opacity-80 mt-1 leading-tight">
                  {c.statLine}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 3,
    title: 'The Solution',
    content: (
      <div className="py-4 flex flex-col gap-4">
        <h2 className="text-2xl font-black text-white leading-tight">
          GreenFleet: electric, employed, and data-driven
        </h2>
        <div className="grid gap-3">
          {[
            {
              icon: '🛵',
              title: 'The right vehicle',
              color: C.vivid,
              items: [
                'Scooter Atlas — fully enclosed electric three-wheeler',
                'R5,950/month all-in — insurance and maintenance included',
                'Lockable cargo box · weather cab · advertising panels',
                'About 60% cheaper per kilometre than running on petrol',
              ],
            },
            {
              icon: '👷',
              title: 'Real employment',
              color: C.gold,
              items: [
                'Two drivers on proper fixed-term six-month contracts',
                'Hired from Soweto — money stays in the community',
                'R6,500 a month, tips paid in full every Friday',
                'Clear path to permanent jobs if the pilot numbers hold',
              ],
            },
            {
              icon: '📊',
              title: 'The technology layer',
              color: C.blue,
              items: [
                'GPS route tracking per vehicle via GridCars',
                'Per-vehicle SavSavvy charging cards — every cent traceable',
                'Three-camera dashcam — delivery proof and driver safety',
                'Monthly investor reports from the very first week',
              ],
            },
          ].map(p => (
            <div
              key={p.title}
              className="rounded-xl overflow-hidden"
              style={{ background: C.coal, border: `1px solid ${p.color}33` }}
            >
              <div
                className="px-4 py-2 font-bold text-sm"
                style={{ background: `${p.color}18`, color: p.color }}
              >
                {p.icon} {p.title}
              </div>
              <div className="p-3 grid grid-cols-2 gap-1.5">
                {p.items.map(item => (
                  <div
                    key={item}
                    className="flex items-start gap-2 text-xs leading-relaxed"
                    style={{ color: C.mint }}
                  >
                    <span style={{ color: p.color, flexShrink: 0 }}>→</span>
                    {item}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 4,
    title: 'The Vehicle',
    content: (
      <div className="py-4 flex flex-col gap-4">
        <h2 className="text-2xl font-black text-white leading-tight">
          Scooter Atlas — confirmed lease terms
        </h2>
        <p className="text-sm leading-relaxed" style={{ color: C.mint }}>
          Every number below comes off the actual signed supplier quote — not estimates.
        </p>
        <div className="rounded-xl overflow-hidden" style={{ border: `1px solid ${C.vivid}33` }}>
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: C.pine }}>
                <th className="text-left p-3 text-white font-bold">Item</th>
                <th className="text-right p-3 text-white font-bold">Amount</th>
                <th className="text-left p-3 text-white font-bold hidden sm:table-cell">Notes</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Security deposit', 'R6,750', 'Once-off per vehicle'],
                ['Base rental', 'R5,138.24', 'Per month'],
                ['Insurance — Tier A', 'R422.55', 'Vehicle cover — built in'],
                ['Maintenance', 'R388.96', 'Servicing — built in'],
                ['Total monthly (with VAT)', 'R5,950', '★ Everything included'],
                ['On-the-road fee', 'R1,564', 'Once-off'],
                ['Term', '24 months', 'Then 20% residual for ownership'],
              ].map(([item, amt, note], i) => {
                const isKey = i === 4
                return (
                  <tr
                    key={item}
                    style={{ background: isKey ? `${C.vivid}18` : i % 2 === 0 ? C.coal : '#0D1810' }}
                  >
                    <td className="p-3 font-medium" style={{ color: isKey ? C.vivid : C.mint }}>
                      {item}
                    </td>
                    <td
                      className="p-3 text-right font-bold"
                      style={{ color: isKey ? C.vivid : 'white' }}
                    >
                      {amt}
                    </td>
                    <td
                      className="p-3 text-xs hidden sm:table-cell"
                      style={{ color: C.muted }}
                    >
                      {note}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div
          className="rounded-xl p-4 text-sm leading-relaxed"
          style={{ background: `${C.vivid}10`, border: `1px solid ${C.vivid}33`, color: C.mint }}
        >
          The important thing here is that the R5,950 already includes vehicle insurance
          and maintenance. There is no separate servicing bill to worry about.
          The only gap is cargo cover — which is budgeted separately at R450 a month.
        </div>
      </div>
    ),
  },
  {
    id: 5,
    title: 'Business Model',
    content: (
      <div className="py-4 flex flex-col gap-4">
        <h2 className="text-2xl font-black text-white leading-tight">
          Four revenue streams. One clean electric fleet.
        </h2>
        <div className="grid gap-2">
          {[
            {
              icon: '📦',
              name: 'Parcel delivery',
              rate: 'R45 per drop',
              vol: '12 drops a day × 26 days',
              rev: 'R14,040 / scooter / month',
              color: C.vivid,
              note: 'The morning anchor — Takealot TFS and courier overflow',
            },
            {
              icon: '🔗',
              name: 'Uber Connect',
              rate: 'R35 per trip',
              vol: '4 trips a day × 26 days',
              rev: 'R3,640 / scooter / month',
              color: C.blue,
              note: 'Good for filling the mid-morning lull between parcel runs',
            },
            {
              icon: '🍱',
              name: 'Uber Eats',
              rate: 'R28 per trip',
              vol: '4 trips a day × 26 days',
              rev: 'R2,912 / scooter / month',
              color: '#06C167',
              note: 'Lower rate but high volume — the lunch window pays well',
            },
            {
              icon: '🎨',
              name: 'Wrap advertising',
              rate: 'R500 per scooter',
              vol: 'Both vehicles from Month 3',
              rev: 'R1,000 per month total',
              color: C.gold,
              note: 'GPS-verified suburb exposure — something open bikes cannot sell',
            },
          ].map(s => (
            <div
              key={s.name}
              className="rounded-xl p-3"
              style={{ background: C.coal, border: `1px solid ${s.color}33` }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 flex-1">
                  <span className="text-xl mt-0.5">{s.icon}</span>
                  <div>
                    <div className="font-bold text-white text-sm">{s.name}</div>
                    <div className="text-xs mt-0.5" style={{ color: C.muted }}>
                      {s.rate} · {s.vol}
                    </div>
                    <div className="text-xs mt-1" style={{ color: '#5A8A6A' }}>
                      {s.note}
                    </div>
                  </div>
                </div>
                <div className="font-bold text-xs whitespace-nowrap pt-0.5" style={{ color: s.color }}>
                  {s.rev}
                </div>
              </div>
            </div>
          ))}
        </div>
        <div
          className="rounded-xl p-4"
          style={{ background: `${C.vivid}12`, border: `1px solid ${C.vivid}44` }}
        >
          <div className="text-xs uppercase tracking-widest font-bold mb-1" style={{ color: C.muted }}>
            Two scooters at steady state
          </div>
          <div className="text-3xl font-black" style={{ color: C.vivid }}>
            R44,940 / month
          </div>
          <div className="text-xs mt-1.5" style={{ color: C.mint }}>
            Break-even is reached at around 53% of capacity — meaning there is real room to
            miss some volume and still cover costs. That's the buffer the pilot is built on.
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 6,
    title: 'Investment Ask',
    content: (
      <div className="py-4 flex flex-col gap-4">
        <h2 className="text-2xl font-black text-white leading-tight">
          R65,000 as a loan. No equity. You choose how you get it back.
        </h2>
        <div className="grid gap-3">
          {[
            {
              label: 'Option A — Monthly',
              highlight: 'R3,151 / month',
              detail: 'Over 24 months · total R75,624 · R10,624 interest',
              color: C.vivid,
              recommended: true,
            },
            {
              label: 'Option B — Lump sum',
              highlight: 'R74,750 at end',
              detail: '12-month term · or R84,500 at 24 months',
              color: C.gold,
              recommended: false,
            },
            {
              label: 'Option C — Revenue share',
              highlight: '25% of net profit',
              detail: 'Paid once a year · capped at R91,000 · no equity',
              color: C.blue,
              recommended: false,
            },
          ].map(o => (
            <div
              key={o.label}
              className="rounded-xl p-4"
              style={{
                background: C.coal,
                border: `1px solid ${o.recommended ? C.vivid : o.color + '44'}`,
              }}
            >
              {o.recommended && (
                <div className="text-xs font-bold mb-1.5" style={{ color: C.vivid }}>
                  ★ Recommended — best fit for the cash flow
                </div>
              )}
              <div className="font-bold text-sm text-white mb-1">{o.label}</div>
              <div className="text-lg font-black" style={{ color: o.color }}>
                {o.highlight}
              </div>
              <div className="text-xs mt-1" style={{ color: C.muted }}>
                {o.detail}
              </div>
            </div>
          ))}
        </div>
        <div
          className="rounded-xl p-3 text-xs"
          style={{ background: '#0A1F14', border: `1px solid ${C.vivid}22` }}
        >
          <div className="text-xs font-bold mb-2" style={{ color: C.muted }}>
            Where the R65,000 goes
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              ['Deposits (2 vehicles)', 'R13,500'],
              ['On-the-road fees', 'R3,128'],
              ['Vehicle branding', 'R3,000'],
              ['Ramp working capital', 'R41,372'],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between">
                <span style={{ color: C.muted }}>{k}</span>
                <span className="font-bold" style={{ color: C.mint }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
  },
]

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [activeTab, setActiveTab]   = useState('model')
  const [slideIdx, setSlideIdx]     = useState(0)

  // ── Model state — all blank on load ───────────────────────────────────────
  const [scooters, setScooters]             = useState(1)
  const [platforms, setPlatforms]           = useState<Record<string, boolean>>({
    takealot: false, uberConnect: false, uberEats: false, mrD: false, buffalo: false,
  })
  const [volumes, setVolumes]               = useState<Record<string, number>>({
    takealot: 0, uberConnect: 0, uberEats: 0, mrD: 0, buffalo: 0,
  })
  const [wrapAdvertising, setWrapAdvertising] = useState(false)
  const [loanAmount, setLoanAmount]         = useState(LOAN.amount)
  const [loanMonths, setLoanMonths]         = useState(24)
  const [activePreset, setActivePreset]     = useState<string | null>(null)

  const inputs: ScenarioInputs = { scooters, platforms, volumes, wrapAdvertising, loanAmount, loanMonths }
  const result = useMemo(
    () => calculateScenario(inputs),
    [scooters, platforms, volumes, wrapAdvertising, loanAmount, loanMonths],
  )

  const applyPreset = useCallback((preset: typeof PRESETS[0]) => {
    setScooters(preset.scooters)
    setPlatforms({ ...preset.platforms })
    setVolumes({ ...preset.volumes })
    setWrapAdvertising(preset.wrapAdvertising)
    setLoanMonths(preset.loanMonths)
    setActivePreset(preset.id)
  }, [])

  const handleVolumeChange = (id: string, val: number) => {
    setVolumes(v => ({ ...v, [id]: val }))
    setActivePreset(null)
  }
  const handlePlatformToggle = (id: string) => {
    setPlatforms(p => ({ ...p, [id]: !p[id] }))
    if (!platforms[id] && volumes[id] === 0) {
      // Auto-set a starting volume when enabling a platform
      const pl = PLATFORMS[id as keyof typeof PLATFORMS]
      setVolumes(v => ({ ...v, [id]: Math.round(pl.maxDropsPerDay * 0.5) }))
    }
    setActivePreset(null)
  }

  const hasRevenue = result.monthly.grossRevenue > 0
  const anyPlatformOn = Object.values(platforms).some(Boolean)

  // Revenue pie data
  const pieData = Object.keys(PLATFORMS)
    .map(id => ({
      name: PLATFORMS[id as keyof typeof PLATFORMS].shortName,
      value: result.monthly.platformRevenue[id] || 0,
      color: PLATFORMS[id as keyof typeof PLATFORMS].color,
    }))
    .filter(d => d.value > 0)
  if (result.monthly.wrapRevenue > 0)
    pieData.push({ name: 'Wraps', value: result.monthly.wrapRevenue, color: C.gold })

  // Scale chart — how profit changes with more scooters
  const scaleData = Array.from({ length: Math.min(scooters + 7, 15) }, (_, i) => {
    const s = i + 1
    const perScooterRev = scooters > 0 ? result.monthly.grossRevenue / scooters : 0
    const rev  = Math.round(perScooterRev * s)
    const cost = Math.round(
      COSTS.depotContribution +
      ((result.monthly.totalVariableCosts - COSTS.depotContribution) / (scooters || 1)) * s +
      result.monthly.loanRepayment,
    )
    return { label: `${s}`, revenue: rev, costs: cost, profit: rev - cost }
  })

  const { monthly, sixMonth, setup, loan, viability } = result

  return (
    <div className="min-h-screen" style={{ background: C.forest }}>

      {/* ── TOP NAV ─────────────────────────────────────────────────── */}
      <nav
        className="sticky top-0 z-50 border-b"
        style={{ background: '#060F09EE', borderColor: `${C.vivid}22`, backdropFilter: 'blur(12px)' }}
      >
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center gap-4">
          {/* Logo */}
          <div className="flex items-center gap-2 mr-2 flex-shrink-0">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center font-black text-xs"
              style={{ background: C.vivid, color: C.ink }}
            >
              GF
            </div>
            <div>
              <div className="font-black text-sm text-white leading-none">GreenFleet SA</div>
              <div className="text-xs leading-none" style={{ color: C.muted }}>Investor Platform</div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 overflow-x-auto flex-1">
            {TABS.map(t => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all"
                style={{
                  background: activeTab === t.id ? `${C.vivid}1A` : 'transparent',
                  color: activeTab === t.id ? C.vivid : C.muted,
                  border: activeTab === t.id ? `1px solid ${C.vivid}55` : '1px solid transparent',
                }}
              >
                <span>{t.icon}</span>
                {t.label}
              </button>
            ))}
          </div>

          {/* Live indicator */}
          <div className="flex items-center gap-1.5 text-xs flex-shrink-0" style={{ color: C.muted }}>
            <span
              className="w-2 h-2 rounded-full"
              style={{ background: hasRevenue ? C.vivid : '#444', animation: hasRevenue ? 'pulse 2s infinite' : 'none' }}
            />
            {hasRevenue ? 'Live' : 'Waiting'}
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-6">

        {/* ════════════════════════════════════════════════════════════
            TAB: FINANCIAL MODEL
        ════════════════════════════════════════════════════════════ */}
        {activeTab === 'model' && (
          <div className="flex flex-col gap-6 animate-fade-in">

            {/* ── Status banner ─────────────────────────────────────── */}
            <div
              className="rounded-2xl p-5"
              style={{ background: C.ink, border: `1px solid ${C.vivid}22` }}
            >
              <div className="flex items-start justify-between flex-wrap gap-3 mb-4">
                <div>
                  <h1 className="text-2xl font-black text-white">
                    Build Your Financial Model
                  </h1>
                  <p className="text-sm mt-1" style={{ color: C.muted }}>
                    {hasRevenue
                      ? 'Everything updates the moment you change a number — no save button needed.'
                      : "You're starting with a clean slate. Pick a platform below and drag the volume slider to see what's possible."}
                  </p>
                </div>
                <RiskBadge level={viability.riskLevel} />
              </div>

              {/* KPI strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                <MetricCard
                  label="Monthly Revenue"
                  value={hasRevenue ? fmtRand(monthly.grossRevenue, true) : '—'}
                  sub={scooters + ' scooter' + (scooters !== 1 ? 's' : '')}
                  color={C.vivid}
                  glow={hasRevenue}
                />
                <MetricCard
                  label="Monthly Costs"
                  value={fmtRand(monthly.totalAllInCosts, true)}
                  sub="incl. loan repayment"
                  color={C.gold}
                />
                <MetricCard
                  label="Net Each Month"
                  value={hasRevenue ? fmtRand(monthly.netSurplus, true) : '—'}
                  sub={hasRevenue ? fmtPct(monthly.netMarginPct) + ' margin' : 'no revenue yet'}
                  color={!hasRevenue ? C.muted : monthly.netSurplus >= 0 ? C.vivid : C.red}
                />
                <MetricCard
                  label="Break-even"
                  value={
                    !hasRevenue
                      ? '—'
                      : sixMonth.breakEvenMonth
                      ? 'Month ' + sixMonth.breakEvenMonth
                      : 'Not in 6mo'
                  }
                  sub={
                    hasRevenue && viability.utilizationNeeded < 100
                      ? fmtPct(viability.utilizationNeeded) + ' utilisation needed'
                      : hasRevenue
                      ? 'needs more volume'
                      : 'add a platform to see'
                  }
                  color={
                    !hasRevenue ? C.muted : sixMonth.breakEvenMonth ? C.vivid : C.red
                  }
                />
              </div>

              {/* Viability message */}
              <div
                className="rounded-xl px-4 py-3"
                style={{
                  background: !hasRevenue
                    ? '#0A1A10'
                    : viability.riskLevel === 'low'
                    ? `${C.vivid}12`
                    : viability.riskLevel === 'high' || viability.riskLevel === 'critical'
                    ? '#2A0A0A'
                    : `${C.gold}10`,
                }}
              >
                <div
                  className="text-sm font-semibold"
                  style={{
                    color: !hasRevenue
                      ? C.muted
                      : viability.riskLevel === 'low'
                      ? C.vivid
                      : viability.riskLevel === 'high' || viability.riskLevel === 'critical'
                      ? C.red
                      : C.gold,
                  }}
                >
                  {viability.message}
                </div>
                {viability.hint && (
                  <div className="text-xs mt-1" style={{ color: C.muted }}>
                    {viability.hint}
                  </div>
                )}
              </div>
            </div>

            {/* ── Two-column layout ─────────────────────────────────── */}
            <div className="grid grid-cols-1 xl:grid-cols-[380px_1fr] gap-6">

              {/* LEFT COLUMN — controls */}
              <div className="flex flex-col gap-5">

                {/* Presets */}
                <div
                  className="rounded-2xl p-4"
                  style={{ background: C.coal, border: `1px solid ${C.vivid}22` }}
                >
                  <SectionTitle>Load a Scenario</SectionTitle>
                  <p className="text-xs mb-3" style={{ color: C.muted }}>
                    These are ready-made models. Pick one to see a realistic picture,
                    then tweak anything you like.
                  </p>
                  <div className="flex flex-col gap-2">
                    {PRESETS.map(p => {
                      const badgeColors: Record<string, string> = {
                        vivid: C.vivid, gold: C.gold, pine: C.mint,
                        blue: C.blue, red: C.red, muted: C.muted,
                      }
                      const bc = badgeColors[p.badgeColor] || C.vivid
                      return (
                        <button
                          key={p.id}
                          onClick={() => applyPreset(p)}
                          className="text-left rounded-xl p-3 transition-all"
                          style={{
                            background: activePreset === p.id ? `${C.vivid}18` : '#0D1810',
                            border: `1px solid ${activePreset === p.id ? C.vivid : C.vivid + '22'}`,
                          }}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-white text-sm">{p.name}</span>
                            <span
                              className="text-xs px-2 py-0.5 rounded-full font-semibold flex-shrink-0"
                              style={{ background: `${bc}1A`, color: bc }}
                            >
                              {p.badge}
                            </span>
                          </div>
                          <div className="text-xs mt-0.5" style={{ color: C.muted }}>
                            {p.description}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Fleet size */}
                <div
                  className="rounded-2xl p-4"
                  style={{ background: C.coal, border: `1px solid ${C.vivid}22` }}
                >
                  <SectionTitle>Fleet Size</SectionTitle>
                  <p className="text-xs mb-3" style={{ color: C.muted }}>
                    Start with one scooter and see exactly what it can earn. Add more
                    when the numbers justify it.
                  </p>
                  <div className="flex items-center gap-4">
                    <div>
                      <div className="text-4xl font-black leading-none" style={{ color: C.vivid }}>
                        {scooters}
                      </div>
                      <div className="text-xs mt-1" style={{ color: C.muted }}>
                        scooter{scooters !== 1 ? 's' : ''}
                      </div>
                    </div>
                    <div className="flex-1">
                      <input
                        type="range" min={1} max={20} value={scooters}
                        onChange={e => { setScooters(+e.target.value); setActivePreset(null) }}
                        className="w-full"
                      />
                      <div className="flex justify-between text-xs mt-1" style={{ color: '#2A4A34' }}>
                        <span>1</span><span>20</span>
                      </div>
                    </div>
                    <div className="text-xs text-right flex-shrink-0" style={{ color: C.muted }}>
                      <div className="font-semibold" style={{ color: C.mint }}>
                        {fmtRand(setup.deposits, true)}
                      </div>
                      <div>deposits</div>
                    </div>
                  </div>
                </div>

                {/* Platforms */}
                <div
                  className="rounded-2xl p-4"
                  style={{ background: C.coal, border: `1px solid ${C.vivid}22` }}
                >
                  <SectionTitle>Platforms & Daily Volumes</SectionTitle>
                  <p className="text-xs mb-3" style={{ color: C.muted }}>
                    Switch a platform on to activate it. Then drag the slider to set
                    how many jobs per scooter per day you think you can realistically do.
                  </p>
                  <div className="flex flex-col gap-3">
                    {Object.values(PLATFORMS).map(pl => (
                      <div
                        key={pl.id}
                        className="rounded-xl overflow-hidden transition-all"
                        style={{
                          background: platforms[pl.id] ? '#0D1810' : '#080F0A',
                          border: `1px solid ${platforms[pl.id] ? pl.color + '55' : '#ffffff0A'}`,
                        }}
                      >
                        {/* Header row */}
                        <div className="flex items-center justify-between p-3">
                          <label className="flex items-center gap-2.5 cursor-pointer flex-1">
                            <input
                              type="checkbox"
                              checked={!!platforms[pl.id]}
                              onChange={() => handlePlatformToggle(pl.id)}
                            />
                            <div>
                              <div
                                className="text-xs font-bold"
                                style={{ color: platforms[pl.id] ? pl.color : C.muted }}
                              >
                                {pl.icon} {pl.name}
                              </div>
                              <div className="text-xs mt-0.5" style={{ color: '#3A5A44' }}>
                                R{pl.ratePerDrop}/drop
                              </div>
                            </div>
                          </label>
                          <div
                            className="text-sm font-black flex-shrink-0"
                            style={{ color: platforms[pl.id] ? pl.color : '#2A3A2A' }}
                          >
                            {platforms[pl.id] && volumes[pl.id] > 0
                              ? fmtRand(pl.ratePerDrop * volumes[pl.id] * 26 * scooters, true) + '/mo'
                              : '—'}
                          </div>
                        </div>

                        {/* Volume slider — only when on */}
                        {platforms[pl.id] && (
                          <div
                            className="px-3 pb-3 pt-0"
                            style={{ borderTop: `1px solid ${pl.color}22` }}
                          >
                            <div className="flex justify-between text-xs mb-1.5 mt-2">
                              <span style={{ color: C.muted }}>Drops per scooter per day</span>
                              <span className="font-bold" style={{ color: pl.color }}>
                                {volumes[pl.id]}
                              </span>
                            </div>
                            <input
                              type="range"
                              min={0}
                              max={pl.maxDropsPerDay}
                              value={volumes[pl.id]}
                              onChange={e => handleVolumeChange(pl.id, +e.target.value)}
                              className="w-full"
                            />
                            <div
                              className="flex justify-between text-xs mt-0.5"
                              style={{ color: '#2A3A2A' }}
                            >
                              <span>0</span>
                              <span>max {pl.maxDropsPerDay}/day</span>
                            </div>
                            {/* Tip */}
                            <div
                              className="text-xs mt-2 leading-relaxed"
                              style={{ color: '#3A6A4A' }}
                            >
                              {pl.tip}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Wrap advertising */}
                <div
                  className="rounded-2xl p-4"
                  style={{ background: C.coal, border: `1px solid ${C.vivid}22` }}
                >
                  <SectionTitle>Wrap Advertising</SectionTitle>
                  <label
                    className="flex items-start gap-3 cursor-pointer rounded-xl p-3 transition-all"
                    style={{
                      background: wrapAdvertising ? `${C.gold}10` : '#0D1810',
                      border: `1px solid ${wrapAdvertising ? C.gold + '55' : '#ffffff0A'}`,
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={wrapAdvertising}
                      onChange={e => { setWrapAdvertising(e.target.checked); setActivePreset(null) }}
                      className="mt-0.5"
                    />
                    <div className="flex-1">
                      <div
                        className="text-sm font-bold"
                        style={{ color: wrapAdvertising ? C.gold : C.muted }}
                      >
                        🎨 Side and rear panel advertising
                      </div>
                      <div className="text-xs mt-1 leading-relaxed" style={{ color: C.muted }}>
                        R500 per scooter per month. Because every delivery photo also proves
                        your advertiser's wrap was in that suburb — something open bikes can't offer.
                      </div>
                    </div>
                    <div
                      className="text-sm font-black flex-shrink-0"
                      style={{ color: wrapAdvertising ? C.gold : '#2A3A2A' }}
                    >
                      {wrapAdvertising ? fmtRand(WRAP_REVENUE_PER_SCOOTER * scooters, true) : '—'}
                    </div>
                  </label>
                </div>

                {/* Loan structure */}
                <div
                  className="rounded-2xl p-4"
                  style={{ background: C.coal, border: `1px solid ${C.vivid}22` }}
                >
                  <SectionTitle>Loan Structure</SectionTitle>
                  <p className="text-xs mb-3" style={{ color: C.muted }}>
                    The model starts at R65,000 — the confirmed ask for two scooters.
                    Adjust it to see how the repayment affects your monthly numbers.
                  </p>
                  <div className="flex flex-col gap-3">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span style={{ color: C.muted }}>Loan amount</span>
                        <span className="font-bold text-white">{fmtRand(loanAmount)}</span>
                      </div>
                      <input
                        type="range"
                        min={36000}
                        max={200000}
                        step={1000}
                        value={loanAmount}
                        onChange={e => { setLoanAmount(+e.target.value); setActivePreset(null) }}
                        className="w-full"
                      />
                      <div className="flex justify-between text-xs" style={{ color: '#2A4A34' }}>
                        <span>R36K min</span><span>R200K</span>
                      </div>
                    </div>

                    <div>
                      <div className="text-xs mb-2" style={{ color: C.muted }}>Repayment term</div>
                      <div className="flex gap-2">
                        {[12, 24, 36].map(m => (
                          <button
                            key={m}
                            onClick={() => { setLoanMonths(m); setActivePreset(null) }}
                            className="flex-1 py-2 rounded-lg text-xs font-bold transition-all"
                            style={{
                              background: loanMonths === m ? C.vivid : '#0D1810',
                              color: loanMonths === m ? C.ink : C.muted,
                              border: `1px solid ${loanMonths === m ? C.vivid : '#ffffff18'}`,
                            }}
                          >
                            {m} months
                          </button>
                        ))}
                      </div>
                    </div>

                    <div
                      className="rounded-xl p-3 text-xs"
                      style={{ background: '#0D1810', border: `1px solid ${C.vivid}18` }}
                    >
                      <div className="flex justify-between mb-1">
                        <span style={{ color: C.muted }}>Monthly repayment</span>
                        <span className="font-bold text-white">{fmtRand(monthly.loanRepayment)}</span>
                      </div>
                      <div className="flex justify-between mb-1">
                        <span style={{ color: C.muted }}>Total repaid</span>
                        <span className="font-bold" style={{ color: C.mint }}>
                          {fmtRand(loan.monthly.totalRepaid)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span style={{ color: C.muted }}>Total interest</span>
                        <span className="font-bold" style={{ color: C.gold }}>
                          {fmtRand(loan.monthly.interest)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              {/* RIGHT COLUMN — charts and output */}
              <div className="flex flex-col gap-5">

                {/* Revenue + cost breakdown side by side */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                  {/* Revenue pie */}
                  <div
                    className="rounded-2xl p-4"
                    style={{ background: C.coal, border: `1px solid ${C.vivid}22` }}
                  >
                    <SectionTitle>Revenue Mix</SectionTitle>
                    {!hasRevenue ? (
                      <EmptyState message="Turn on a platform to see where your revenue comes from." />
                    ) : (
                      <>
                        <ResponsiveContainer width="100%" height={160}>
                          <PieChart>
                            <Pie
                              data={pieData}
                              cx="50%" cy="50%"
                              innerRadius={44} outerRadius={72}
                              dataKey="value"
                              paddingAngle={3}
                            >
                              {pieData.map((entry, i) => (
                                <Cell key={i} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip
                              formatter={(v: number) => fmtRand(v)}
                              contentStyle={{ background: C.ink, border: `1px solid ${C.vivid}44`, borderRadius: 8 }}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                        <div className="flex flex-col gap-1.5 mt-2">
                          {pieData.map(d => (
                            <div key={d.name} className="flex items-center justify-between text-xs">
                              <div className="flex items-center gap-2">
                                <div
                                  className="w-2 h-2 rounded-full flex-shrink-0"
                                  style={{ background: d.color }}
                                />
                                <span style={{ color: C.mint }}>{d.name}</span>
                              </div>
                              <span className="font-bold text-white">{fmtRand(d.value, true)}</span>
                            </div>
                          ))}
                          <div
                            className="flex justify-between text-xs pt-1.5 mt-0.5 font-bold"
                            style={{ borderTop: `1px solid ${C.vivid}22` }}
                          >
                            <span style={{ color: C.vivid }}>Total</span>
                            <span className="text-white">{fmtRand(monthly.grossRevenue, true)}</span>
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Cost breakdown */}
                  <div
                    className="rounded-2xl p-4"
                    style={{ background: C.coal, border: `1px solid ${C.vivid}22` }}
                  >
                    <SectionTitle>Monthly Costs</SectionTitle>
                    <div className="flex flex-col gap-2">
                      {[
                        { label: 'Rent-to-Buy',        v: monthly.vehicleCosts,    color: C.vivid },
                        { label: 'Driver salaries',    v: monthly.driverCosts,     color: C.blue },
                        { label: 'Charging',           v: monthly.chargingCosts,   color: '#06C167' },
                        { label: 'Cargo insurance',    v: monthly.insuranceCosts,  color: C.gold },
                        { label: 'GPS + roadside',     v: monthly.gpsCosts + monthly.roadsideCosts, color: C.purple },
                        { label: 'Depot',              v: monthly.depotCosts,      color: C.mint },
                        { label: 'Loan repayment',     v: monthly.loanRepayment,   color: C.red },
                      ].map(row => (
                        <div key={row.label}>
                          <div className="flex justify-between text-xs mb-1">
                            <span style={{ color: C.muted }}>{row.label}</span>
                            <span className="font-bold text-white">{fmtRand(row.v, true)}</span>
                          </div>
                          <div className="h-1.5 rounded-full" style={{ background: '#ffffff0D' }}>
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${Math.min((row.v / monthly.totalAllInCosts) * 100, 100)}%`,
                                background: row.color,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                      <div
                        className="flex justify-between text-xs pt-2 mt-1 font-bold"
                        style={{ borderTop: `1px solid ${C.vivid}22` }}
                      >
                        <span style={{ color: C.gold }}>Total all-in</span>
                        <span className="text-white">{fmtRand(monthly.totalAllInCosts, true)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Six-month cash flow */}
                <div
                  className="rounded-2xl p-4"
                  style={{ background: C.coal, border: `1px solid ${C.vivid}22` }}
                >
                  <SectionTitle>Six-Month Cash Flow Projection</SectionTitle>
                  <p className="text-xs mb-4" style={{ color: C.muted }}>
                    Revenue ramps in — 40% in Month 1, 70% in Month 2, 90% in Month 3, full
                    rate from Month 4. Costs are full from Day 1 because leases and salaries
                    don't wait for volume.
                  </p>
                  {!hasRevenue ? (
                    <EmptyState message="Add some delivery volume to see the cash flow projection." />
                  ) : (
                    <>
                      <ResponsiveContainer width="100%" height={220}>
                        <AreaChart
                          data={sixMonth.months}
                          margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
                        >
                          <defs>
                            <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%"  stopColor={C.vivid} stopOpacity={0.28} />
                              <stop offset="95%" stopColor={C.vivid} stopOpacity={0.02} />
                            </linearGradient>
                            <linearGradient id="cashGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%"  stopColor={C.gold} stopOpacity={0.28} />
                              <stop offset="95%" stopColor={C.gold} stopOpacity={0.02} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff07" />
                          <XAxis dataKey="month" tick={{ fill: C.muted, fontSize: 11 }} />
                          <YAxis
                            tickFormatter={v => fmtRand(v, true)}
                            tick={{ fill: C.muted, fontSize: 11 }}
                            width={62}
                          />
                          <Tooltip content={<CustomTooltip />} />
                          <Legend wrapperStyle={{ fontSize: 11, color: C.muted }} />
                          <Area
                            type="monotone" dataKey="revenue" name="Revenue"
                            stroke={C.vivid} fill="url(#revGrad)" strokeWidth={2}
                          />
                          <Area
                            type="monotone" dataKey="costs" name="Costs"
                            stroke={C.red} fill="none" strokeWidth={2} strokeDasharray="5 3"
                          />
                          <Area
                            type="monotone" dataKey="cash" name="Cash on hand"
                            stroke={C.gold} fill="url(#cashGrad)" strokeWidth={2}
                          />
                        </AreaChart>
                      </ResponsiveContainer>

                      <div className="grid grid-cols-3 gap-3 mt-4">
                        <div
                          className="text-center rounded-xl p-3"
                          style={{ background: '#0D1810' }}
                        >
                          <div className="text-xs mb-1" style={{ color: C.muted }}>6-month revenue</div>
                          <div className="font-black text-white">
                            {fmtRand(sixMonth.totalRevenue, true)}
                          </div>
                        </div>
                        <div
                          className="text-center rounded-xl p-3"
                          style={{ background: '#0D1810' }}
                        >
                          <div className="text-xs mb-1" style={{ color: C.muted }}>Cash at close</div>
                          <div
                            className="font-black"
                            style={{ color: sixMonth.cashAtClose > 0 ? C.vivid : C.red }}
                          >
                            {fmtRand(sixMonth.cashAtClose, true)}
                          </div>
                        </div>
                        <div
                          className="text-center rounded-xl p-3"
                          style={{ background: '#0D1810' }}
                        >
                          <div className="text-xs mb-1" style={{ color: C.muted }}>Break-even</div>
                          <div
                            className="font-black"
                            style={{ color: sixMonth.breakEvenMonth ? C.vivid : C.red }}
                          >
                            {sixMonth.breakEvenMonth
                              ? 'Month ' + sixMonth.breakEvenMonth
                              : 'Not reached'}
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Scale chart */}
                <div
                  className="rounded-2xl p-4"
                  style={{ background: C.coal, border: `1px solid ${C.vivid}22` }}
                >
                  <SectionTitle>How Profit Scales with Fleet Size</SectionTitle>
                  <p className="text-xs mb-4" style={{ color: C.muted }}>
                    Your current platform mix and volumes, projected across more scooters.
                    Fixed costs like depot and loan repayment are spread wider as you grow —
                    that's where the margin improvement comes from.
                  </p>
                  {!hasRevenue ? (
                    <EmptyState message="Set up your platforms first to see how scale changes the numbers." />
                  ) : (
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart
                        data={scaleData}
                        margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff07" />
                        <XAxis
                          dataKey="label"
                          tick={{ fill: C.muted, fontSize: 10 }}
                          label={{ value: 'Scooters', position: 'insideBottom', offset: -2, fill: C.muted, fontSize: 10 }}
                        />
                        <YAxis
                          tickFormatter={v => fmtRand(v, true)}
                          tick={{ fill: C.muted, fontSize: 10 }}
                          width={58}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                        <Bar dataKey="revenue" name="Revenue" fill={C.vivid} radius={[3, 3, 0, 0]} />
                        <Bar dataKey="costs"   name="Costs"   fill={C.red}   radius={[3, 3, 0, 0]} opacity={0.7} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>

                {/* P&L table */}
                <div
                  className="rounded-2xl p-4"
                  style={{ background: C.coal, border: `1px solid ${C.vivid}22` }}
                >
                  <SectionTitle>Full Monthly P&L</SectionTitle>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm min-w-[360px]">
                      <tbody>
                        {[
                          { label: 'Platform delivery revenue', v: monthly.totalPlatformRevenue, type: 'rev' },
                          { label: 'Wrap advertising',          v: monthly.wrapRevenue,          type: 'rev', sub: true },
                          { label: 'Gross Revenue',             v: monthly.grossRevenue,          type: 'subtotal' },
                          null,
                          { label: 'Vehicle costs (Rent-to-Buy)', v: -monthly.vehicleCosts,      type: 'cost' },
                          { label: 'Driver salaries + data',    v: -monthly.driverCosts,          type: 'cost' },
                          { label: 'Charging',                  v: -monthly.chargingCosts,        type: 'cost' },
                          { label: 'Cargo insurance',           v: -monthly.insuranceCosts,       type: 'cost' },
                          { label: 'GPS + roadside',            v: -(monthly.gpsCosts + monthly.roadsideCosts), type: 'cost' },
                          { label: 'Depot contribution',        v: -monthly.depotCosts,           type: 'cost' },
                          { label: 'Operating Surplus',         v: monthly.operatingSurplus,      type: 'subtotal' },
                          null,
                          { label: 'Loan repayment',            v: -monthly.loanRepayment,        type: 'cost' },
                          { label: 'Net Monthly Surplus',       v: monthly.netSurplus,            type: 'total' },
                        ].map((row, i) => {
                          if (!row) return (
                            <tr key={i}>
                              <td colSpan={2} className="py-1">
                                <div style={{ height: 1, background: `${C.vivid}15` }} />
                              </td>
                            </tr>
                          )
                          const isTotal    = row.type === 'total'
                          const isSubtotal = row.type === 'subtotal'
                          const valColor =
                            row.v >= 0 && row.type !== 'cost'
                              ? isTotal
                                ? monthly.netSurplus >= 0 ? C.vivid : C.red
                                : C.vivid
                              : row.type === 'cost'
                              ? C.muted
                              : C.red

                          return (
                            <tr
                              key={i}
                              style={{
                                background: isTotal
                                  ? `${C.vivid}10`
                                  : isSubtotal
                                  ? '#0D1810'
                                  : i % 2 === 0
                                  ? C.coal
                                  : 'transparent',
                              }}
                            >
                              <td
                                className="py-2 px-3"
                                style={{
                                  color: isTotal
                                    ? 'white'
                                    : isSubtotal
                                    ? C.mint
                                    : row.sub
                                    ? C.muted
                                    : C.mint,
                                  fontWeight: isTotal || isSubtotal ? 700 : 400,
                                  fontSize: isTotal ? 14 : 13,
                                  paddingLeft: row.sub ? 28 : 12,
                                }}
                              >
                                {row.sub ? '↳ ' : ''}{row.label}
                              </td>
                              <td
                                className="py-2 px-3 text-right font-bold"
                                style={{
                                  color: valColor,
                                  fontSize: isTotal ? 15 : 13,
                                }}
                              >
                                {row.v === 0 && row.type === 'rev' && row.sub
                                  ? '—'
                                  : (row.v >= 0 && row.type !== 'cost' ? '+' : '')
                                    + fmtRand(row.v)}
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Loan options */}
                <div
                  className="rounded-2xl p-4"
                  style={{ background: C.coal, border: `1px solid ${C.vivid}22` }}
                >
                  <SectionTitle>Three Ways to Get Your Money Back</SectionTitle>
                  <p className="text-xs mb-4" style={{ color: C.muted }}>
                    No equity under any option — you lend the money and you get it back.
                    The 24-month monthly option is what the cash flow is built around.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div
                      className="rounded-xl p-4"
                      style={{ background: `${C.vivid}0D`, border: `1px solid ${C.vivid}55` }}
                    >
                      <div className="text-xs font-bold mb-2" style={{ color: C.vivid }}>
                        ★ Recommended
                      </div>
                      <div className="font-bold text-white text-sm mb-1">Monthly · 24 months</div>
                      <div className="text-2xl font-black" style={{ color: C.vivid }}>
                        {fmtRand(loan.monthly.repayment)}
                      </div>
                      <div className="text-xs mt-2" style={{ color: C.muted }}>
                        Total: {fmtRand(loan.monthly.totalRepaid)}
                        <br />
                        Interest: {fmtRand(loan.monthly.interest)}
                      </div>
                    </div>
                    <div
                      className="rounded-xl p-4"
                      style={{ background: `${C.gold}0D`, border: `1px solid ${C.gold}44` }}
                    >
                      <div className="text-xs font-bold mb-2" style={{ color: C.gold }}>
                        Lump sum
                      </div>
                      <div className="font-bold text-white text-sm mb-1">End of 12 months</div>
                      <div className="text-2xl font-black" style={{ color: C.gold }}>
                        {fmtRand(loan.lumpSum12.repaid, true)}
                      </div>
                      <div className="text-xs mt-2" style={{ color: C.muted }}>
                        Interest: {fmtRand(loan.lumpSum12.interest)}
                        <br />
                        24-month: {fmtRand(loan.lumpSum24.repaid, true)}
                      </div>
                    </div>
                    <div
                      className="rounded-xl p-4"
                      style={{ background: `${C.blue}0D`, border: `1px solid ${C.blue}44` }}
                    >
                      <div className="text-xs font-bold mb-2" style={{ color: C.blue }}>
                        Revenue share
                      </div>
                      <div className="font-bold text-white text-sm mb-1">25% of annual net</div>
                      <div className="text-2xl font-black" style={{ color: C.blue }}>
                        {hasRevenue ? fmtRand(loan.revenueShare.annualShare, true) : '—'}
                      </div>
                      <div className="text-xs mt-2" style={{ color: C.muted }}>
                        Cap: {fmtRand(loan.revenueShare.cap, true)}
                        <br />
                        Paid once a year — no equity
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════
            TAB: PITCH DECK
        ════════════════════════════════════════════════════════════ */}
        {activeTab === 'pitch' && (
          <div className="animate-fade-in flex flex-col gap-5">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <h1 className="text-2xl font-black text-white">Investor Pitch Deck</h1>
                <p className="text-sm mt-1" style={{ color: C.muted }}>
                  {SLIDES.length} slides · navigate with the arrows or click a title below
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSlideIdx(i => Math.max(0, i - 1))}
                  disabled={slideIdx === 0}
                  className="px-4 py-2 rounded-xl text-sm font-bold transition-all disabled:opacity-25"
                  style={{ background: C.coal, color: C.mint, border: `1px solid ${C.vivid}44` }}
                >
                  ← Prev
                </button>
                <span className="text-sm font-bold px-2" style={{ color: C.muted }}>
                  {slideIdx + 1} / {SLIDES.length}
                </span>
                <button
                  onClick={() => setSlideIdx(i => Math.min(SLIDES.length - 1, i + 1))}
                  disabled={slideIdx === SLIDES.length - 1}
                  className="px-4 py-2 rounded-xl text-sm font-bold transition-all disabled:opacity-25"
                  style={{ background: C.vivid, color: C.ink }}
                >
                  Next →
                </button>
              </div>
            </div>

            {/* Slide thumbnails */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {SLIDES.map((sl, i) => (
                <button
                  key={sl.id}
                  onClick={() => setSlideIdx(i)}
                  className="flex-shrink-0 rounded-lg text-xs font-semibold px-3 py-2 transition-all"
                  style={{
                    background: slideIdx === i ? C.vivid : C.coal,
                    color: slideIdx === i ? C.ink : C.muted,
                    border: `1px solid ${slideIdx === i ? C.vivid : C.vivid + '22'}`,
                  }}
                >
                  {i + 1}. {sl.title}
                </button>
              ))}
            </div>

            {/* Active slide */}
            <div
              className="rounded-2xl overflow-hidden"
              style={{ background: C.ink, border: `1px solid ${C.vivid}33` }}
            >
              <div
                className="px-4 py-2.5 flex items-center gap-2 border-b"
                style={{ background: C.coal, borderColor: `${C.vivid}22` }}
              >
                <span
                  className="text-xs font-bold px-2 py-0.5 rounded"
                  style={{ background: `${C.vivid}22`, color: C.vivid }}
                >
                  {slideIdx + 1}
                </span>
                <span className="text-sm font-bold text-white">{SLIDES[slideIdx].title}</span>
                <span className="ml-auto text-xs" style={{ color: C.muted }}>
                  GreenFleet SA · 2026
                </span>
              </div>
              <div className="p-6 max-w-2xl mx-auto min-h-[460px]">
                {SLIDES[slideIdx].content}
              </div>
            </div>

            {/* Dot navigation */}
            <div className="flex gap-2 justify-center">
              {SLIDES.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setSlideIdx(i)}
                  className="rounded-full transition-all"
                  style={{
                    width: i === slideIdx ? 20 : 8,
                    height: 8,
                    background: i === slideIdx ? C.vivid : `${C.vivid}33`,
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════
            TAB: BUSINESS PLAN
        ════════════════════════════════════════════════════════════ */}
        {activeTab === 'business' && (
          <div className="animate-fade-in max-w-4xl mx-auto">
            <div
              className="rounded-2xl overflow-hidden"
              style={{ background: C.ink, border: `1px solid ${C.vivid}22` }}
            >
              {/* Cover */}
              <div
                className="p-8 text-center"
                style={{
                  background: `linear-gradient(135deg, ${C.ink} 0%, ${C.forest} 100%)`,
                  borderBottom: `1px solid ${C.vivid}33`,
                }}
              >
                <div className="text-4xl font-black text-white">GREENFLEET SOUTH AFRICA</div>
                <div className="text-2xl font-black mt-1" style={{ color: C.vivid }}>(PTY) LTD</div>
                <div
                  className="text-base font-semibold mt-3 tracking-widest uppercase"
                  style={{ color: C.mint }}
                >
                  Comprehensive Business Plan
                </div>
                <div className="text-sm mt-2" style={{ color: C.muted }}>
                  Two Scooter Atlas EV Pilot · Soweto Depot · Launch 1 July 2026
                </div>
                <div
                  className="mt-4 inline-block text-xs px-4 py-1.5 rounded-full"
                  style={{ background: `${C.vivid}1A`, color: C.vivid, border: `1px solid ${C.vivid}44` }}
                >
                  Confidential — For Investor Review Only
                </div>
              </div>

              <div className="p-6 flex flex-col gap-8">
                {[
                  {
                    title: '1. Executive Summary',
                    content: [
                      {
                        type: 'para',
                        text: "GreenFleet South Africa (Pty) Ltd is launching a six-month electric delivery pilot using two Scooter Atlas enclosed electric three-wheelers from a Soweto depot, starting 1 July 2026. The pilot will serve Soweto, Lenasia and Greater Johannesburg South — three areas with high delivery demand and almost no formal EV logistics presence.",
                      },
                      {
                        type: 'para',
                        text: "The goal is simple: produce six clean months of real data that makes expanding to five vehicles fundable on evidence rather than promises. No equity is offered.",
                      },
                      {
                        type: 'kpis',
                        items: [
                          ['R65,000', 'Funding ask', 'Loan at 15% p.a. — no equity'],
                          ['6 months', 'Pilot duration', 'July – December 2026'],
                          ['Month 2', 'First profit', 'Conservative assumption'],
                          ['R26,398', 'Cash at close', 'End of December 2026'],
                        ],
                      },
                    ],
                  },
                  {
                    title: '2. The Vehicle — Scooter Atlas',
                    content: [
                      {
                        type: 'para',
                        text: "The Scooter Atlas is a fully enclosed electric three-wheeler built for cargo and delivery. It has a proper cab, a windshield, front and rear lights, and a lockable cargo box. That last part matters more than it sounds — parcels in an open carrier are exposed at every stop.",
                      },
                      {
                        type: 'table',
                        headers: ['Cost item', 'Amount', 'Notes'],
                        rows: [
                          ['Security deposit', 'R6,750', 'Once-off per vehicle'],
                          ['Base rental', 'R5,138.24', 'Per month'],
                          ['Insurance — Tier A', 'R422.55', 'Vehicle cover — built in'],
                          ['Maintenance', 'R388.96', 'Servicing — built in'],
                          ['Total monthly (with VAT)', 'R5,950', '★ All included'],
                          ['On-the-road fee', 'R1,564', 'Once-off'],
                          ['Term', '24 months', 'Then 20% residual for ownership'],
                        ],
                        highlightRow: 4,
                      },
                      {
                        type: 'callout',
                        text: "The R5,950 monthly figure already includes vehicle insurance and maintenance. There is no separate bill to budget for. The only insurance gap is cargo cover, which is budgeted separately at R450 a month per vehicle.",
                      },
                    ],
                  },
                  {
                    title: '3. Operations',
                    content: [
                      {
                        type: 'para',
                        text: "Both vehicles operate from a Soweto depot, seven days a week, 08:00 to 17:00. They charge overnight from a standard wall socket and top up during the day via GridCars public charging stations — paid with a per-vehicle SavSavvy card so every cent of charging cost is traceable.",
                      },
                      {
                        type: 'table',
                        headers: ['Time', 'Activity'],
                        rows: [
                          ['07:30–08:00', 'Pre-trip check, battery, route plan'],
                          ['08:00–11:00', 'Parcel drops and Uber Connect'],
                          ['11:00–14:00', 'Uber Eats lunch peak and deliveries'],
                          ['14:00–16:30', 'Afternoon parcel and Connect routes'],
                          ['16:30–17:00', 'Back to depot — close-out and charging'],
                          ['Overnight', 'Wall charge at depot — ready by 07:30'],
                        ],
                      },
                      {
                        type: 'para',
                        text: "Two drivers, both on fixed-term six-month contracts at R6,500 a month. Hired from Soweto. Tips paid in full every Friday. If the numbers hold, the honest reward is a permanent job.",
                      },
                    ],
                  },
                  {
                    title: '4. Revenue Model',
                    content: [
                      {
                        type: 'para',
                        text: "The model uses 26 active days per scooter per month — not 30. That allows for rest days, a bad weather day, and the kind of small inefficiencies that are normal when you're starting out. It's meant to be a number you can actually hit.",
                      },
                      {
                        type: 'table',
                        headers: ['Platform', 'Rate', 'Daily jobs', 'Monthly / scooter'],
                        rows: [
                          ['Parcel delivery', 'R45/drop', '12 drops', 'R14,040'],
                          ['Uber Connect', 'R35/trip', '4 trips', 'R3,640'],
                          ['Uber Eats', 'R28/trip', '4 trips', 'R2,912'],
                          ['Delivery total', '—', '20 jobs/day', 'R20,592'],
                          ['Wrap advertising', 'R500/scooter', '—', 'R500'],
                        ],
                        highlightRow: 3,
                      },
                      {
                        type: 'callout',
                        text: "Two scooters at steady state bring in roughly R44,940 a month. Break-even sits at about 53% of full capacity — which means there's real room to underperform and still cover costs.",
                      },
                    ],
                  },
                  {
                    title: '5. Six-Month Cash Flow',
                    content: [
                      {
                        type: 'para',
                        text: "Volume takes time to build. The model assumes 40% in Month 1 as platforms onboard, 70% in Month 2, 90% in Month 3, and full rate from Month 4. Costs are full from Day 1 because that's how real life works.",
                      },
                      {
                        type: 'table',
                        headers: ['Month', 'Revenue', 'All-in cost', 'Net', 'Cash', 'Note'],
                        rows: [
                          ['Jul (M1)', 'R17,576', 'R39,779', '−R22,203', 'R19,169', 'Launch — 40% ramp'],
                          ['Aug (M2)', 'R30,758', 'R39,779', '−R9,021', 'R10,148', '70% volume'],
                          ['Sep (M3)', 'R40,546', 'R39,779', '+R767', 'R10,915', '★ First profit'],
                          ['Oct (M4)', 'R44,940', 'R39,779', '+R5,161', 'R16,076', 'Full run-rate'],
                          ['Nov (M5)', 'R44,940', 'R39,779', '+R5,161', 'R21,237', 'Building up'],
                          ['Dec (M6)', 'R44,940', 'R39,779', '+R5,161', 'R26,398', 'Pilot closes'],
                        ],
                        highlightRow: 2,
                      },
                    ],
                  },
                  {
                    title: '6. What Could Go Wrong',
                    content: [
                      {
                        type: 'para',
                        text: "Every risk in here is named because pretending risks don't exist doesn't make them go away. The biggest one is platforms taking longer to onboard than expected. The whole cash flow is built around that risk — which is why the working capital line exists.",
                      },
                      {
                        type: 'table',
                        headers: ['Risk', 'Likelihood', 'What we do about it', 'Residual'],
                        rows: [
                          ['Platforms onboard slowly', 'Med–High', '40/70/90% ramp assumption. Three platforms, not one.', 'Medium'],
                          ['Revenue below target', 'Medium', 'Break-even at just 53% — real buffer before loss.', 'Medium'],
                          ['Charging too expensive', 'Medium', 'Overnight wall charge first. GridCars only for top-up.', 'Low'],
                          ['Cargo lost or damaged', 'Medium', 'GIT cover from Day 1. R50K per-load per vehicle.', 'Low'],
                          ['Driver walks out', 'Low', 'Fair pay, local hire, tips weekly, real path to permanent job.', 'Low'],
                          ['Vehicle breakdown', 'Low', 'Maintenance inside the lease. Roadside recovery budgeted.', 'Low'],
                        ],
                      },
                    ],
                  },
                  {
                    title: '7. What Comes Next',
                    content: [
                      {
                        type: 'para',
                        text: "The pilot is not the end goal. It's the proof of concept that makes everything after it cheaper to fund. If December 2026 produces clean numbers, the path to five and then ten vehicles becomes a conversation about data — not a leap of faith.",
                      },
                      {
                        type: 'table',
                        headers: ['Stage', 'Fleet', 'Base', 'What unlocks it'],
                        rows: [
                          ['Pilot', '2 EVs', 'Soweto depot', 'Current R65,000 raise'],
                          ['Early expansion', '3–5 EVs', 'Soweto depot, expanded', 'Month 2+ positive'],
                          ['Growth', '6–9 EVs', 'Soweto + satellite', 'Consistent 6-month surplus'],
                          ['Formal hub', '10+ EVs', 'Wynberg or equivalent', 'Fleet too large for depot'],
                        ],
                      },
                      {
                        type: 'callout',
                        text: "Phase 2 funders in the pipeline: GIZ SAGEN (€220K grant), EEP Africa, Vumela Fund, Jozi Angels, DBSA Green Fund, IDC AFD Green Energy.",
                      },
                    ],
                  },
                ].map(section => (
                  <div key={section.title}>
                    <h2
                      className="text-lg font-black text-white mb-3 pb-2"
                      style={{ borderBottom: `1px solid ${C.vivid}33` }}
                    >
                      {section.title}
                    </h2>
                    {section.content.map((block: any, bi: number) => {
                      if (block.type === 'para') return (
                        <p key={bi} className="text-sm mb-3 leading-relaxed" style={{ color: C.mint }}>
                          {block.text}
                        </p>
                      )
                      if (block.type === 'callout') return (
                        <div
                          key={bi}
                          className="rounded-xl p-4 mb-3 text-sm leading-relaxed"
                          style={{ background: `${C.vivid}0D`, border: `1px solid ${C.vivid}44`, color: C.mint }}
                        >
                          {block.text}
                        </div>
                      )
                      if (block.type === 'kpis') return (
                        <div key={bi} className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
                          {block.items.map(([v, l, s]: string[]) => (
                            <div key={l} className="rounded-xl p-3 text-center" style={{ background: C.coal }}>
                              <div className="text-xl font-black" style={{ color: C.vivid }}>{v}</div>
                              <div className="text-xs font-bold mt-1 text-white">{l}</div>
                              <div className="text-xs mt-0.5" style={{ color: C.muted }}>{s}</div>
                            </div>
                          ))}
                        </div>
                      )
                      if (block.type === 'table') return (
                        <div key={bi} className="rounded-xl overflow-hidden mb-3 overflow-x-auto">
                          <table className="w-full text-xs min-w-[380px]">
                            {block.headers && (
                              <thead>
                                <tr style={{ background: C.pine }}>
                                  {block.headers.map((h: string) => (
                                    <th key={h} className="text-left p-2.5 text-white font-bold">{h}</th>
                                  ))}
                                </tr>
                              </thead>
                            )}
                            <tbody>
                              {block.rows.map((row: string[], ri: number) => (
                                <tr
                                  key={ri}
                                  style={{
                                    background:
                                      ri === block.highlightRow
                                        ? `${C.vivid}18`
                                        : ri % 2 === 0
                                        ? C.coal
                                        : '#0D1810',
                                  }}
                                >
                                  {row.map((cell: string, ci: number) => (
                                    <td
                                      key={ci}
                                      className="p-2.5 leading-relaxed"
                                      style={{
                                        color:
                                          ri === block.highlightRow
                                            ? ci === 0 ? C.vivid : 'white'
                                            : ci === 0 ? C.mint : C.muted,
                                        fontWeight: ri === block.highlightRow || ci === 0 ? 700 : 400,
                                      }}
                                    >
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )
                      return null
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════
            TAB: INVESTOR PROPOSAL
        ════════════════════════════════════════════════════════════ */}
        {activeTab === 'investor' && (
          <div className="animate-fade-in max-w-3xl mx-auto">
            <div
              className="rounded-2xl overflow-hidden"
              style={{ background: C.ink, border: `1px solid ${C.vivid}22` }}
            >
              {/* Cover */}
              <div
                className="p-8"
                style={{
                  background: `linear-gradient(135deg, #060F09 0%, ${C.forest} 100%)`,
                  borderBottom: `1px solid ${C.vivid}33`,
                }}
              >
                <div className="text-3xl font-black text-white">
                  GREENFLEET SOUTH AFRICA (PTY) LTD
                </div>
                <div className="text-base mt-2" style={{ color: C.vivid }}>
                  Investor Loan Proposal
                </div>
                <div className="text-sm mt-0.5" style={{ color: C.muted }}>
                  Two Scooter Atlas EV Pilot · Launch 1 July 2026 · Confidential
                </div>
                <div className="mt-5 grid grid-cols-2 gap-2 text-sm">
                  {[
                    ['Director', 'Thando Magwentshu'],
                    ['Bank account', 'FNB 63212043945'],
                    ['Email', 'greenfleet.za@gmail.com'],
                    ['Phone', '+27 78 427 6861'],
                    ['Depot', 'Soweto, Johannesburg'],
                    ['Launch date', '1 July 2026'],
                  ].map(([k, v]) => (
                    <div key={k} className="flex gap-2">
                      <span className="font-bold flex-shrink-0" style={{ color: C.muted }}>{k}:</span>
                      <span style={{ color: C.mint }}>{v}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-6 flex flex-col gap-5">
                {[
                  {
                    title: '1. What I\'m asking for',
                    body: "R65,000 to put two enclosed electric delivery vehicles on the road on 1 July 2026 and run them for six months out of a Soweto depot.\n\nThe money is a loan. You get it back in full, your way, with interest at 15% per annum. There is no equity in this — no shares, no part-ownership, no being tied into the business. You lend, you get repaid, you're out clean.",
                  },
                  {
                    title: '2. Why this isn\'t a pie-in-the-sky pitch',
                    body: "The company is registered. The FNB business account is open. Every rand you put in goes through that account — there's a paper trail with your name on it, never through a personal account.\n\nThe lease figures in this document come straight off the actual signed supplier quote. Not estimates. Not ballpark numbers. The confirmed monthly amount is R5,950 per vehicle, all-in, including insurance and maintenance.\n\nThe plan is deliberately small. Two vehicles is enough to prove whether this works without risking everything on it.",
                  },
                  {
                    title: '3. The vehicle',
                    body: "The Scooter Atlas is an enclosed electric three-wheeler. It has a cab, a windshield, lights, and a lockable cargo box. It's not a scooter you sit on in the rain — it's a proper delivery vehicle, just much smaller and cheaper to run than a van.\n\nThree things make it commercially useful. It keeps working when it rains — open-bike operators park off in a Highveld storm. The cargo box locks, so parcels aren't sitting exposed at a traffic light. And it costs about 60% less per kilometre to run than a petrol vehicle.",
                  },
                  {
                    title: '4. How you get your money back',
                    body: "Option A — Monthly instalments. R3,151 a month over 24 months. Total paid back: R75,624. This is the option the cash flow is built around and it's serviceable from Month 2 onwards.\n\nOption B — Lump sum at the end. R74,750 at 12 months, or R84,500 at 24 months. Useful if you'd rather not receive small monthly payments.\n\nOption C — Annual revenue share. Instead of fixed interest, you take 25% of the pilot's net operating profit once a year, until the total reaches R91,000 (1.4× your money). On the conservative numbers in this plan, the first annual payment would be around R13,500. If the business does better, you get there faster.\n\nAll three options are a clean exit. No equity changes hands.",
                  },
                  {
                    title: '5. What you get as a backer',
                    body: "Every month from Week 1: the FNB bank statement, the SavSavvy charging receipts broken down by vehicle, the delivery counts per platform, the actual income received, and the loan repayment status.\n\nYou'll be named as a founding backer in everything we raise after this pilot. If there's a Phase 2 round, you're first in the queue.\n\nA formal loan agreement will be signed by the director, witnessed, and held by both parties. This isn't a handshake — it's a document.",
                  },
                  {
                    title: '6. The honest version',
                    body: "The company is real. The vehicles are real. The depot is real. The drivers will be real people from Soweto — not hypothetical hires.\n\nThe thing that could go wrong is platforms taking longer to onboard us than planned. That's the real risk, and it's not hidden anywhere in this plan. The cash flow is built around exactly that possibility — starting at 40% of full volume and ramping slowly. The cash never runs out even on that conservative track.\n\nIf both vehicles hit the numbers in this plan, we walk out of December 2026 with six months of clean data that makes a five-vehicle expansion fundable on evidence rather than hope. If they don't, we've risked R65,000 and learned the truth cheaply. Either way, it's a useful outcome — and that's the whole point of calling it a pilot.",
                  },
                ].map(section => (
                  <div
                    key={section.title}
                    className="rounded-xl p-5"
                    style={{ background: C.coal, border: `1px solid ${C.vivid}15` }}
                  >
                    <h3
                      className="font-black text-white text-base mb-3 pb-2"
                      style={{ borderBottom: `1px solid ${C.vivid}22` }}
                    >
                      {section.title}
                    </h3>
                    {section.body.split('\n\n').map((para, i) => (
                      <p
                        key={i}
                        className="text-sm mb-2 last:mb-0 leading-relaxed"
                        style={{ color: C.mint }}
                      >
                        {para}
                      </p>
                    ))}
                  </div>
                ))}

                {/* Closing */}
                <div
                  className="rounded-xl p-6 text-center"
                  style={{
                    background: `linear-gradient(135deg, ${C.forest} 0%, ${C.ink} 100%)`,
                    border: `1px solid ${C.vivid}44`,
                  }}
                >
                  <div className="text-xl font-black text-white mb-1">
                    GreenFleet South Africa (Pty) Ltd
                  </div>
                  <div className="text-sm mb-3" style={{ color: C.mint }}>
                    Director: Thando Magwentshu
                  </div>
                  <div className="flex flex-wrap gap-4 justify-center text-sm">
                    <span style={{ color: C.muted }}>greenfleet.za@gmail.com</span>
                    <span style={{ color: C.muted }}>+27 78 427 6861</span>
                    <span style={{ color: C.muted }}>FNB 63212043945</span>
                  </div>
                  <div className="mt-3 text-xs" style={{ color: '#3A5A44' }}>
                    Confidential. Prepared for private investor review.
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Footer */}
      <footer
        className="mt-12 border-t py-6 text-center"
        style={{ borderColor: `${C.vivid}18` }}
      >
        <div className="text-xs" style={{ color: '#2A4A34' }}>
          GreenFleet South Africa (Pty) Ltd · Soweto Depot · Launch 1 July 2026
        </div>
      </footer>
    </div>
  )
}
