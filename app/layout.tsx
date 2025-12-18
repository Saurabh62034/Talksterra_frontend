import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Real-time Chat & Calling Platform',
  description: 'Phase-1 MVP - Anonymous chat and calling',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}



