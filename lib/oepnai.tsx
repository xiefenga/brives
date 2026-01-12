import { env } from '~/env'
import { createOpenAI } from '@ai-sdk/openai'

export const openai = createOpenAI({
  apiKey: env.AI_GATEWAY_API_KEY,
  baseURL: env.AI_GATEWAY_API_BASE_URL,
})
