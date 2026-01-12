import { Hono } from 'hono'
import { z } from 'zod'
import { eq, desc, isNull, and, sql, asc } from 'drizzle-orm'

import { db } from '~/server/db'
import { threads, messages, assistantMessages } from '~/server/db/schema'
import { auth } from '~/server/auth'
import authMiddleware from '../../middlewares/auth'

import type { Attachment as DbAttachment } from '~/server/db/schemas/message'

/**
 * Thread 路由
 * 用于管理用户的对话线程
 */
const threadRoutes = new Hono<{
  Variables: {
    user: typeof auth.$Infer.Session.user
    session: typeof auth.$Infer.Session.session
  }
}>()
  .use(authMiddleware)

  /**
   * 获取当前用户的所有对话列表
   * 按更新时间倒序排列，只返回未删除的对话
   */
  .get('/', async (c) => {
    const user = c.get('user')

    const threadList = await db
      .select({
        id: threads.id,
        title: threads.title,
        createdAt: sql<number>`trunc(extract(epoch from ${threads.createdAt}) * 1000)::float8`,
        updatedAt: sql<number>`trunc(extract(epoch from ${threads.updatedAt}) * 1000)::float8`,
        created: threads.createdAt,
        updated: threads.updatedAt,
      })
      .from(threads)
      .where(and(eq(threads.userId, user.id), isNull(threads.deletedAt)))
      .orderBy(desc(threads.updatedAt))

    return c.json(threadList)
  })

  /**
   * 获取单个对话的详情和消息历史
   */
  .get('/:id', async (c) => {
    const user = c.get('user')
    const threadId = c.req.param('id')

    // 获取 thread 信息
    const threadResults = await db
      .select({
        id: threads.id,
        title: threads.title,
        activeMessageId: threads.activeMessageId,
        activeAssistantBranch: threads.activeAssistantBranch,
        createdAt: sql<number>`trunc(extract(epoch from ${threads.createdAt}) * 1000)::float8`,
        updatedAt: sql<number>`trunc(extract(epoch from ${threads.updatedAt}) * 1000)::float8`,
      })
      .from(threads)
      .where(and(eq(threads.id, threadId), eq(threads.userId, user.id), isNull(threads.deletedAt)))

    const thread = threadResults[0]
    if (!thread) {
      return c.json({ error: 'Thread not found' }, 404)
    }

    // 获取该 thread 的所有消息
    const messageList = await db
      .select({
        id: messages.id,
        parentId: messages.parentId,
        branchIndex: messages.branchIndex,
        content: messages.content,
        attachments: messages.attachments,
        createdAt: sql<number>`trunc(extract(epoch from ${messages.createdAt}) * 1000)::float8`,
      })
      .from(messages)
      .where(and(eq(messages.threadId, threadId), isNull(messages.deletedAt)))
      .orderBy(asc(messages.createdAt))

    // 获取所有 assistant 消息
    const messageIds = messageList.map((m) => m.id)
    let assistantMessageList: {
      id: string
      messageId: string
      branchIndex: number
      content: string
      model: string | null
      createdAt: number
    }[] = []

    if (messageIds.length > 0) {
      assistantMessageList = await db
        .select({
          id: assistantMessages.id,
          messageId: assistantMessages.messageId,
          branchIndex: assistantMessages.branchIndex,
          content: assistantMessages.content,
          model: assistantMessages.model,
          createdAt: sql<number>`trunc(extract(epoch from ${assistantMessages.createdAt}) * 1000)::float8`,
        })
        .from(assistantMessages)
        .where(isNull(assistantMessages.deletedAt))
    }

    // 构建消息树并获取活跃路径
    const conversationMessages = buildConversationPath(
      messageList,
      assistantMessageList,
      thread.activeMessageId,
      thread.activeAssistantBranch,
    )

    return c.json({
      thread,
      messages: conversationMessages,
      // 返回最后一条用户消息的 ID，用于后续发送消息
      lastMessageId: thread.activeMessageId,
    })
  })

  /**
   * 创建新对话
   */
  .post('/', async (c) => {
    const user = c.get('user')

    // 验证请求体
    const schema = z.object({
      title: z.string().min(1).max(200).optional().default('New Chat'),
    })

    const body = await c.req.json()
    const result = schema.safeParse(body)

    if (!result.success) {
      return c.json({ error: 'Invalid request body', details: result.error.flatten() }, 400)
    }

    const { title } = result.data

    const [newThread] = await db
      .insert(threads)
      .values({
        userId: user.id,
        title,
      })
      .returning()

    return c.json({ thread: newThread }, 201)
  })

  /**
   * 更新对话标题
   */
  .patch('/:id', async (c) => {
    const user = c.get('user')
    const threadId = c.req.param('id')

    // 验证请求体
    const schema = z.object({
      title: z.string().min(1).max(200),
    })

    const body = await c.req.json()
    const result = schema.safeParse(body)

    if (!result.success) {
      return c.json({ error: 'Invalid request body', details: result.error.flatten() }, 400)
    }

    const { title } = result.data

    const [updatedThread] = await db
      .update(threads)
      .set({ title })
      .where(and(eq(threads.id, threadId), eq(threads.userId, user.id)))
      .returning()

    if (!updatedThread) {
      return c.json({ error: 'Thread not found' }, 404)
    }

    return c.json({ thread: updatedThread })
  })

  /**
   * 软删除对话
   */
  .delete('/:id', async (c) => {
    const user = c.get('user')
    const threadId = c.req.param('id')

    const [deletedThread] = await db
      .update(threads)
      .set({ deletedAt: new Date() })
      .where(and(eq(threads.id, threadId), eq(threads.userId, user.id)))
      .returning()

    if (!deletedThread) {
      return c.json({ error: 'Thread not found' }, 404)
    }

    return c.json({ success: true })
  })

/**
 * 构建对话路径
 * 从 activeMessageId 向上遍历，获取完整的对话历史
 */
function buildConversationPath(
  messageList: {
    id: string
    parentId: string | null
    branchIndex: number
    content: string
    attachments: DbAttachment[] | null
    createdAt: number
  }[],
  assistantMessageList: {
    id: string
    messageId: string
    branchIndex: number
    content: string
    model: string | null
    createdAt: number
  }[],
  activeMessageId: string | null,
  activeAssistantBranch: number,
): {
  id: string
  role: 'user' | 'assistant'
  content: string
  attachments?: { id: string; type: string; url: string; name: string }[]
  createdAt: number
  branchInfo?: { currentIndex: number; totalCount: number }
}[] {
  if (!activeMessageId || messageList.length === 0) {
    return []
  }

  // 创建消息 ID 到消息的映射
  const messageMap = new Map(messageList.map((m) => [m.id, m]))

  // 创建 messageId 到 assistant 消息列表的映射
  const assistantMap = new Map<string, typeof assistantMessageList>()
  for (const am of assistantMessageList) {
    const existing = assistantMap.get(am.messageId) || []
    existing.push(am)
    assistantMap.set(am.messageId, existing)
  }

  // 从 activeMessageId 向上遍历，收集消息路径
  const path: string[] = []
  let currentId: string | null = activeMessageId

  while (currentId) {
    path.unshift(currentId)
    const msg = messageMap.get(currentId)
    currentId = msg?.parentId ?? null
  }

  // 构建结果
  const result: {
    id: string
    role: 'user' | 'assistant'
    content: string
    attachments?: { id: string; type: string; url: string; name: string }[]
    createdAt: number
    branchInfo?: { currentIndex: number; totalCount: number }
  }[] = []

  for (let i = 0; i < path.length; i++) {
    const msgId = path[i]
    const msg = messageMap.get(msgId)
    if (!msg) continue

    // 计算用户消息的分支信息
    const siblingMessages = messageList.filter((m) => m.parentId === msg.parentId)
    const userBranchInfo =
      siblingMessages.length > 1
        ? {
            currentIndex: msg.branchIndex,
            totalCount: siblingMessages.length,
          }
        : undefined

    // 添加用户消息
    result.push({
      id: msg.id,
      role: 'user',
      content: msg.content,
      attachments: msg.attachments?.map((att) => ({
        id: att.id,
        type: att.type,
        url: att.url,
        name: att.name,
      })),
      createdAt: msg.createdAt,
      branchInfo: userBranchInfo,
    })

    // 获取该用户消息的 assistant 回复
    const assistantMsgs = assistantMap.get(msgId) || []
    if (assistantMsgs.length > 0) {
      // 按 branchIndex 排序
      assistantMsgs.sort((a, b) => a.branchIndex - b.branchIndex)

      // 确定当前活跃的 assistant 分支
      // 如果是最后一条消息，使用 activeAssistantBranch
      // 否则使用最新的分支（最大 branchIndex）
      const isLastMessage = i === path.length - 1
      const activeBranch = isLastMessage ? activeAssistantBranch : assistantMsgs.length - 1
      const activeAssistant = assistantMsgs.find((am) => am.branchIndex === activeBranch) || assistantMsgs[assistantMsgs.length - 1]

      if (activeAssistant && activeAssistant.content) {
        const assistantBranchInfo =
          assistantMsgs.length > 1
            ? {
                currentIndex: activeAssistant.branchIndex,
                totalCount: assistantMsgs.length,
              }
            : undefined

        result.push({
          id: activeAssistant.id,
          role: 'assistant',
          content: activeAssistant.content,
          createdAt: activeAssistant.createdAt,
          branchInfo: assistantBranchInfo,
        })
      }
    }
  }

  return result
}

export default threadRoutes
