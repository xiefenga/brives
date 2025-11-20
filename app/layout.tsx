import '~/styles/globals.css'

import { type Metadata } from 'next'

export const metadata: Metadata = {
  title: 'brives',
  description: 'building evolving components',
  icons: [{ rel: 'icon', url: '/favicon.ico' }],
}

const RootLayout = ({ children }: Readonly<{ children: React.ReactNode }>) => {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

export default RootLayout
