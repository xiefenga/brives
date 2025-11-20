import { type Config } from 'drizzle-kit'

import { env } from 'env'

export default {
  schema: './server/db/schema.ts',
  dialect: 'postgresql',
  dbCredentials: {
    url: env.DATABASE_URL,
  },
  tablesFilter: ['brives_*'],
} satisfies Config
