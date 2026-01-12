'use client'

import { Loader2 } from 'lucide-react'
import { useMutation } from '@tanstack/react-query'

import AppLogo from '~/components/app-logo'

import { Card } from '~/components/ui/card'
import { Button } from '~/components/ui/button'

interface Props {
  onGithubLogin: () => Promise<void>
}

const LoginForm = ({ onGithubLogin }: Props) => {
  const { isPending, mutate } = useMutation({
    mutationKey: ['login.github'],
    mutationFn: () => onGithubLogin(),
  })

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-8">
      <div className="from-background to-background/95 absolute inset-0 bg-linear-to-br">
        <div className="via-background absolute inset-0 bg-linear-to-br from-violet-400/30 to-violet-400/30" />
      </div>

      <div className="relative w-full max-w-[420px]">
        <div
          className="bg-background/40 absolute -top-6 left-1/2 h-full w-[90%] -translate-x-1/2 rounded-2xl backdrop-blur-sm before:absolute before:top-0 before:right-[16.67%] before:left-[16.67%] before:h-px before:bg-linear-to-r before:from-transparent before:via-violet-600/30 before:to-transparent sm:w-[80%]"
          aria-hidden="true"
        />

        <div
          className="bg-background/50 absolute -top-3 left-1/2 h-full w-[95%] -translate-x-1/2 rounded-2xl backdrop-blur-sm before:absolute before:top-0 before:right-[16.67%] before:left-[16.67%] before:h-px before:bg-linear-to-r before:from-transparent before:via-violet-600/60 before:to-transparent sm:w-[90%]"
          aria-hidden="true"
        />

        <Card className="from-background/80 to-background/70 border-border/40 after:from-background/90 after:to-background/80 relative w-full border-[1.5px] bg-linear-to-b p-4 shadow-[0_2px_10px_rgba(0,0,0,0.1)] backdrop-blur-sm before:absolute before:inset-0 before:-top-px before:right-[16.67%] before:left-[16.67%] before:-z-10 before:h-px before:rounded-[inherit] before:bg-linear-to-r before:from-transparent before:via-violet-600/80 before:to-transparent before:p-px after:absolute after:inset-0 after:-z-10 after:rounded-[inherit] after:bg-linear-to-b sm:p-8">
          <div className="space-y-2 text-center sm:space-y-3">
            <div className="mx-auto flex h-16 w-16 transform items-center justify-center rounded-2xl transition-transform duration-200 sm:h-18 sm:w-18">
              <AppLogo className="sm:h-[72px] sm:w-[72px]" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">brives</h2>
            <p className="text-muted-foreground/90 text-sm sm:text-base">building evolving components.</p>
          </div>

          <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
            <Button
              type="button"
              variant="default"
              className="bg-primary hover:bg-primary/90 h-10 w-full transform cursor-pointer font-medium shadow-[0_4px_12px_rgba(0,0,0,0.1)] transition-all duration-200 hover:shadow-[0_6px_16px_rgba(0,0,0,0.12)] sm:h-12"
              onClick={() => mutate()}
            >
              {isPending ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <div className="icon-[mdi--github] text-lg" />}
              Sign in with Github
            </Button>
          </form>
        </Card>
      </div>
    </div>
  )
}

export default LoginForm
