import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'MaeBot Enterprise',
  description: 'ระบบจัดการความรู้อัจฉริยะระดับ Enterprise',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  )
}
