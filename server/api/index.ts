import { Hono } from 'hono'
import { logger } from 'hono/logger'

import authRoutes from './routes/auth'
import chatRoutes from './routes/chat'
import threadRoutes from './routes/thread'

const app = new Hono().basePath('/api')

app.use(logger())

const routes = app.route('/chat', chatRoutes).route('/auth', authRoutes).route('/threads', threadRoutes)

export default app

export type AppType = typeof routes
