import { cache } from 'react'
import { headers } from 'next/headers'
import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'

import { env } from '~/env'
import { db } from '~/server/db'
import { skipStateMismatch } from './plugins/skip-state-mismatch'

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
  }),
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    github: {
      clientId: env.BETTER_AUTH_GITHUB_CLIENT_ID,
      clientSecret: env.BETTER_AUTH_GITHUB_CLIENT_SECRET,
      redirectURI: 'http://localhost:4915/api/auth/callback/github',
    },
  },
  plugins: [skipStateMismatch()],
  onAPIError: {
    throw: true,
    onError: (error, ctx) => {
      // Custom error handling
      console.error('Auth error:', error)
    },
  },
})

export type Session = typeof auth.$Infer.Session

export const getSession = cache(async () => auth.api.getSession({ headers: await headers() }))
