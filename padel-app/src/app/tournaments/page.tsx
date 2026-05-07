import { TournamentList } from '@/components/tournaments/TournamentList'

export default function TournamentsPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 text-sm text-indigo-800">
        <strong>Tournament data</strong> is scraped daily from APPT and FIP websites.
        Update your registration status using the dropdown on each tournament card.
      </div>
      <TournamentList />
    </div>
  )
}
