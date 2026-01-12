import { redirect } from 'next/navigation'

import { getSession } from '~/server/auth'

import AppSidebar from '~/components/layout/app-sidebar'
import AsideThreadList from '~/components/layout/aside-thread-list'

import type { ReactNode } from 'react'

const AuthLayout = async ({ children }: Readonly<{ children: ReactNode }>) => {
  const session = await getSession()

  if (!session) {
    redirect('/login')
  }

  return (
    <AppSidebar>
      <div className="flex h-full w-full overflow-hidden">
        <AsideThreadList className="w-64 shrink-0" />
        <main className="bg-background ml-4 w-0 flex-1 rounded-xl">{children}</main>
      </div>
    </AppSidebar>
  )
}

export default AuthLayout
