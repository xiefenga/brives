import type { BetterAuthPlugin } from 'better-auth'

export const skipStateMismatch = (): BetterAuthPlugin => {
  return {
    id: 'skip-state-mismatch',
    init(ctx) {
      return {
        context: {
          ...ctx,
          oauthConfig: {
            skipStateCookieCheck: true,
            ...ctx?.oauthConfig,
          },
        },
      }
    },
  }
}

export default skipStateMismatch
