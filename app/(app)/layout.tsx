import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { BottomNav } from '@/components/ui/BottomNav'
import { DeviceSimulator } from '@/components/ui/DeviceSimulator'

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  return (
    <DeviceSimulator>
      <div className="app-layout">
        <div className="app-content">
          {children}
        </div>
        <BottomNav />

        <style>{`
          .app-layout {
            min-height: 100vh;
            background: var(--fundo);
            display: flex;
            flex-direction: column;
          }

          .app-content {
            flex: 1;
            padding-bottom: 68px; /* altura do bottom nav */
            max-width: 480px;
            margin: 0 auto;
            width: 100%;
          }
        `}</style>
      </div>
    </DeviceSimulator>
  )
}
