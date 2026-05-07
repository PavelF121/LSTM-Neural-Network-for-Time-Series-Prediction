import { SummaryCards } from '@/components/dashboard/SummaryCards'
import { RecentGamesWidget } from '@/components/dashboard/RecentGamesWidget'
import { NextCourtWidget } from '@/components/dashboard/NextCourtWidget'
import { TournamentWidget } from '@/components/dashboard/TournamentWidget'

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <SummaryCards />
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        <RecentGamesWidget />
        <NextCourtWidget />
        <TournamentWidget />
      </div>
    </div>
  )
}
