import { Hono } from 'hono'

import { auth } from '~/server/auth'

const authRoutes = new Hono().on(['POST', 'GET'], '/**', (c) => {
  return auth.handler(c.req.raw)
})

export default authRoutes
