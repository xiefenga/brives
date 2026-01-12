'use client'

import { Toaster } from 'sonner'
import { ThemeProvider } from 'next-themes'
import { QueryClientProvider } from '@tanstack/react-query'

import { useGetQueryClient } from '~/lib/query-client'

import type { PropsWithChildren } from 'react'

const Providers = ({ children }: PropsWithChildren) => {
  const queryClient = useGetQueryClient()

  return (
    <ThemeProvider attribute="class">
      <QueryClientProvider client={queryClient}>
        <Toaster />
        {children}
      </QueryClientProvider>
    </ThemeProvider>
  )
}

export default Providers
