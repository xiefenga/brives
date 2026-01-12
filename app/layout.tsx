import '~/styles/globals.css'

import Providers from './providers'

import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'brives',
  description: 'building evolving components',
  icons: [{ rel: 'icon', url: '/favicon.ico' }],
}

const RootLayout = ({ children }: Readonly<{ children: React.ReactNode }>) => {
  return (
    <html suppressHydrationWarning lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}

export default RootLayout
