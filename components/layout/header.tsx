import { headers } from 'next/headers'
import invariant from 'tiny-invariant'
import { redirect } from 'next/navigation'
import { Rubik_Distressed } from 'next/font/google'

import { cn } from '~/lib/utils'
import { auth, getSession } from '~/server/auth'

import AppLogo from '~/components/app-logo'
import AvatarDropdown from './avatar-dropdown'

const rubikDistressed = Rubik_Distressed({
  weight: '400',
})

const Header = async () => {
  const session = await getSession()
  invariant(session)
  return (
    <header className="relative z-20 flex h-[50px] w-full shrink-0 items-center justify-between px-3 sm:px-2">
      {/* logo */}
      <div className="flex items-center gap-1">
        <AppLogo className="w-7" />
        <h1 className={cn(rubikDistressed.className, 'text-2xl font-bold')}>brives</h1>
      </div>
      {/* user */}
      <AvatarDropdown
        name={session.user.name}
        avatar={session.user.image || ''}
        onLogout={async () => {
          'use server'
          await auth.api.signOut({ headers: await headers() })
          redirect('/')
        }}
      />
    </header>
  )
}

export default Header
