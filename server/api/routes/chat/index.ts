import { Hono } from 'hono'
import { streamText } from 'ai'
import { eq, and, isNull, desc } from 'drizzle-orm'

import { openai } from '~/lib/oepnai'
import { db } from '~/server/db'
import { threads, messages, assistantMessages } from '~/server/db/schema'
import { auth } from '~/server/auth'
import authMiddleware from '../../middlewares/auth'

import type { CoreMessage, ImagePart, TextPart } from 'ai'
import type { Attachment as DbAttachment } from '~/server/db/schemas/message'

/**
 * 请求附件类型
 */
interface RequestAttachment {
  name?: string
  contentType?: string
  url: string
}

/**
 * 请求消息类型
 */
interface RequestMessage {
  role: 'user' | 'assistant'
  content: string
  attachments?: RequestAttachment[]
}

/**
 * 聊天请求体
 */
interface ChatRequest {
  threadId?: string
  messages: RequestMessage[]
  /** 父消息 ID（用于分叉） */
  parentMessageId?: string
}

/**
 * 将请求消息转换为 AI SDK 的 CoreMessage 格式
 */
function convertToCoreMessages(messages: RequestMessage[]): CoreMessage[] {
  return messages.map((message) => {
    if (message.role === 'user' && message.attachments?.length) {
      const parts: (TextPart | ImagePart)[] = []

      for (const attachment of message.attachments) {
        if (attachment.contentType?.startsWith('image/')) {
          parts.push({
            type: 'image',
            image: attachment.url,
          })
        }
      }

      if (message.content) {
        parts.push({
          type: 'text',
          text: message.content,
        })
      }

      return {
        role: 'user',
        content: parts,
      } as CoreMessage
    }

    return {
      role: message.role,
      content: message.content,
    } as CoreMessage
  })
}

/**
 * 将请求附件转换为数据库附件格式
 */
function convertToDbAttachments(attachments?: RequestAttachment[]): DbAttachment[] {
  if (!attachments?.length) return []

  return attachments.map((att, index) => ({
    id: `att-${Date.now()}-${index}`,
    type: (att.contentType?.startsWith('image/') ? 'image' : 'file') as DbAttachment['type'],
    url: att.url,
    name: att.name || 'attachment',
    size: 0,
    mimeType: att.contentType || 'application/octet-stream',
  }))
}

/**
 * 生成对话标题（使用第一条消息的前 50 个字符）
 */
function generateTitle(content: string): string {
  const cleaned = content.replace(/\s+/g, ' ').trim()
  return cleaned.length > 50 ? cleaned.substring(0, 50) + '...' : cleaned
}

const chatRoutes = new Hono<{
  Variables: {
    user: typeof auth.$Infer.Session.user
    session: typeof auth.$Infer.Session.session
  }
}>()

/**
 * 聊天接口
 * 支持流式响应、图片附件和数据入库
 */
chatRoutes.post('/', authMiddleware, async (c) => {
  const user = c.get('user')
  const { threadId, messages: requestMessages, parentMessageId }: ChatRequest = await c.req.json()

  // 获取最后一条用户消息
  const lastUserMessage = requestMessages.filter((m) => m.role === 'user').pop()
  if (!lastUserMessage) {
    return c.json({ error: 'No user message provided' }, 400)
  }

  let currentThreadId = threadId
  const currentParentId = parentMessageId

  // 如果没有 threadId，创建新的 thread
  if (!currentThreadId) {
    const newThreads = await db
      .insert(threads)
      .values({
        userId: user.id,
        title: generateTitle(lastUserMessage.content),
      })
      .returning()

    const newThread = newThreads[0]
    if (!newThread) {
      return c.json({ error: 'Failed to create thread' }, 500)
    }
    currentThreadId = newThread.id
  }

  // 计算 branchIndex（同一个 parentId 下的分支数量）
  let branchIndex = 0
  if (currentParentId) {
    const existingBranches = await db
      .select()
      .from(messages)
      .where(and(eq(messages.parentId, currentParentId), isNull(messages.deletedAt)))

    branchIndex = existingBranches.length
  }

  // 保存用户消息
  const savedUserMessages = await db
    .insert(messages)
    .values({
      threadId: currentThreadId,
      userId: user.id,
      parentId: currentParentId || null,
      branchIndex,
      content: lastUserMessage.content,
      attachments: convertToDbAttachments(lastUserMessage.attachments),
    })
    .returning()

  const savedUserMessage = savedUserMessages[0]
  if (!savedUserMessage) {
    return c.json({ error: 'Failed to save user message' }, 500)
  }

  // 计算 assistant 的 branchIndex
  const existingAssistantMessages = await db
    .select()
    .from(assistantMessages)
    .where(and(eq(assistantMessages.messageId, savedUserMessage.id), isNull(assistantMessages.deletedAt)))

  const assistantBranchIndex = existingAssistantMessages.length

  // 创建 assistant 消息记录（初始为空）
  const savedAssistantMessages = await db
    .insert(assistantMessages)
    .values({
      messageId: savedUserMessage.id,
      branchIndex: assistantBranchIndex,
      content: '',
      model: 'gemini-2.5-flash',
    })
    .returning()

  const savedAssistantMessage = savedAssistantMessages[0]
  if (!savedAssistantMessage) {
    return c.json({ error: 'Failed to save assistant message' }, 500)
  }

  // 更新 thread 的 activeMessageId
  await db
    .update(threads)
    .set({
      activeMessageId: savedUserMessage.id,
      activeAssistantBranch: assistantBranchIndex,
    })
    .where(eq(threads.id, currentThreadId))

  // 调用 AI 生成回复
  const assistantMessageId = savedAssistantMessage.id
  const result = streamText({
    model: openai.chat('gemini-2.5-flash'),
    system: '你是一个有帮助的 AI 助手。请用中文回复。',
    messages: convertToCoreMessages(requestMessages),
    onFinish: async ({ text }) => {
      // 更新 assistant 消息内容和完成时间
      await db
        .update(assistantMessages)
        .set({
          content: text,
          finishedAt: new Date(),
        })
        .where(eq(assistantMessages.id, assistantMessageId))
    },
  })

  // 在响应头中返回新创建的 ID
  const response = result.toTextStreamResponse()

  // 添加自定义 headers
  response.headers.set('X-Thread-Id', currentThreadId)
  response.headers.set('X-Message-Id', savedUserMessage.id)
  response.headers.set('X-Assistant-Message-Id', savedAssistantMessage.id)

  return response
})

/**
 * 重新生成 AI 回复
 */
chatRoutes.post('/regenerate', authMiddleware, async (c) => {
  const user = c.get('user')
  const { messageId }: { messageId: string } = await c.req.json()

  // 获取用户消息
  const userMessages = await db
    .select()
    .from(messages)
    .where(and(eq(messages.id, messageId), eq(messages.userId, user.id), isNull(messages.deletedAt)))

  const userMessage = userMessages[0]
  if (!userMessage) {
    return c.json({ error: 'Message not found' }, 404)
  }

  // 获取该消息的所有历史消息（构建对话上下文）
  const conversationMessages = await getConversationHistory(userMessage.id)

  // 计算新的 branchIndex
  const existingAssistantMessages = await db
    .select()
    .from(assistantMessages)
    .where(and(eq(assistantMessages.messageId, messageId), isNull(assistantMessages.deletedAt)))

  const newBranchIndex = existingAssistantMessages.length

  // 创建新的 assistant 消息
  const savedAssistantMessages = await db
    .insert(assistantMessages)
    .values({
      messageId: messageId,
      branchIndex: newBranchIndex,
      content: '',
      model: 'gemini-2.5-flash',
    })
    .returning()

  const savedAssistantMessage = savedAssistantMessages[0]
  if (!savedAssistantMessage) {
    return c.json({ error: 'Failed to save assistant message' }, 500)
  }

  // 更新 thread 的 activeAssistantBranch
  await db
    .update(threads)
    .set({
      activeAssistantBranch: newBranchIndex,
    })
    .where(eq(threads.id, userMessage.threadId))

  // 调用 AI 生成回复
  const assistantMessageId = savedAssistantMessage.id
  const result = streamText({
    model: openai.chat('gemini-2.5-flash'),
    system: '你是一个有帮助的 AI 助手。请用中文回复。',
    messages: conversationMessages,
    onFinish: async ({ text }) => {
      await db
        .update(assistantMessages)
        .set({
          content: text,
          finishedAt: new Date(),
        })
        .where(eq(assistantMessages.id, assistantMessageId))
    },
  })

  const response = result.toTextStreamResponse()
  response.headers.set('X-Assistant-Message-Id', savedAssistantMessage.id)
  response.headers.set('X-Branch-Index', String(newBranchIndex))

  return response
})

/**
 * 获取对话历史
 * 从指定消息向上遍历，构建完整的对话上下文
 */
async function getConversationHistory(messageId: string): Promise<CoreMessage[]> {
  const result: CoreMessage[] = []

  let currentId: string | null = messageId

  while (currentId) {
    const msgs = await db
      .select()
      .from(messages)
      .where(and(eq(messages.id, currentId), isNull(messages.deletedAt)))

    const msg = msgs[0]
    if (!msg) break

    // 获取该消息的活跃 assistant 回复
    const assistantMsgs = await db
      .select()
      .from(assistantMessages)
      .where(and(eq(assistantMessages.messageId, msg.id), isNull(assistantMessages.deletedAt)))
      .orderBy(desc(assistantMessages.branchIndex))
      .limit(1)

    const assistantMsg = assistantMsgs[0]

    // 添加 assistant 消息（如果有）
    if (assistantMsg && assistantMsg.content) {
      result.unshift({
        role: 'assistant',
        content: assistantMsg.content,
      })
    }

    // 添加用户消息
    const userContent: (TextPart | ImagePart)[] = []

    // 处理附件
    if (msg.attachments && Array.isArray(msg.attachments)) {
      for (const att of msg.attachments as DbAttachment[]) {
        if (att.type === 'image') {
          userContent.push({
            type: 'image',
            image: att.url,
          })
        }
      }
    }

    // 添加文本
    if (msg.content) {
      userContent.push({
        type: 'text',
        text: msg.content,
      })
    }

    const firstContent = userContent[0]
    result.unshift({
      role: 'user',
      content: userContent.length === 1 && firstContent?.type === 'text' ? msg.content : userContent,
    })

    currentId = msg.parentId
  }

  return result
}

export default chatRoutes
