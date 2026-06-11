import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'GreenFleet SA — Investor Platform',
  description: 'Two Scooter Atlas EV Pilot · Soweto Depot · Launch 1 July 2026 · Interactive Financial Modelling',
  icons: { icon: '/favicon.svg' },
  openGraph: {
    title: 'GreenFleet South Africa — Investor Platform',
    description: 'Electric last-mile delivery pilot. Explore financials, model scenarios, and read the business case.',
    type: 'website',
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
