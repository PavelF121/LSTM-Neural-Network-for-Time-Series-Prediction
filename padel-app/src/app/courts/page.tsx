import { VenueCalendar } from '@/components/courts/VenueCalendar'

export default function CourtsPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-800">
        <strong>Court data:</strong> Add your Playtomic credentials in <code className="bg-blue-100 px-1 rounded">.env.local</code> to see real-time availability.
        Court slots sync every 10 minutes automatically.
      </div>
      <VenueCalendar />
    </div>
  )
}
