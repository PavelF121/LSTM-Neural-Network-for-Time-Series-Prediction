import { GameFeed } from '@/components/whatsapp/GameFeed'
import { GroupManager } from '@/components/whatsapp/GroupManager'

export default function WhatsAppPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
        <strong>Setup required:</strong> Run <code className="bg-amber-100 px-1 rounded">npm run daemon</code> in a second terminal and scan the QR code with WhatsApp to start monitoring your groups.
      </div>
      <GroupManager />
      <GameFeed />
    </div>
  )
}
