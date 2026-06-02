import { DeviceSimulator } from '@/components/ui/DeviceSimulator'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <DeviceSimulator>{children}</DeviceSimulator>
}
