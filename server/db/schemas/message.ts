import { relations } from 'drizzle-orm'
import { pgTable, text, timestamp, uuid, index, integer, jsonb } from 'drizzle-orm/pg-core'

import { user } from './auth'
import { threads } from './thread'

/**
 * 附件类型
 */
export type Attachment = {
  id: string
  type: 'image' | 'file' | 'audio' | 'video'
  url: string
  name: string
  size: number
  mimeType: string
}

/**
 * 消息表 - 存储用户消息
 *
 * ## 对话结构
 *
 * 对话链：user → assistant → user → assistant → ...
 * - user message 通过 parentAssistantId 指向上一个 assistant message
 * - assistant message 通过 messageId 指向它回复的 user message
 *
 * ## 分叉与重新生成
 *
 * 1. **Assistant 重新生成**：同一个 user message 可以有多个 assistant 回复
 *    - 多个 assistantMessages 的 messageId 指向同一个 message
 *    - 用 assistantMessages.branchIndex 区分
 *    - 切换 assistant 回复时，后续对话也会跟着变（因为后续 user message 的 parentAssistantId 不同）
 *
 * 2. **User 分叉**：在某个 assistant 回复后，用户重新输入
 *    - 多个 message 的 parentAssistantId 指向同一个 assistant message
 *    - 用 message.branchIndex 区分
 *
 * ## 示例对话树
 *
 * ```
 * User A (parentAssistantId: null)
 *   └── Assistant A1 (messageId: A, branch: 0)
 *         │
 *         ├── User B (parentAssistantId: A1, branch: 0)
 *         │     ├── Assistant B1 (messageId: B, branch: 0)
 *         │     │     └── User C (parentAssistantId: B1)
 *         │     │           └── Assistant C1
 *         │     │
 *         │     └── Assistant B2 (messageId: B, branch: 1) ← 重新生成
 *         │           └── User C' (parentAssistantId: B2) ← 切换到 B2 时显示
 *         │                 └── Assistant C'1
 *         │
 *         └── User B' (parentAssistantId: A1, branch: 1) ← ⭐ 用户分叉
 *               └── Assistant B'1
 * ```
 *
 * 切换 Assistant B1 ↔ B2 时，后续对话自动切换：
 * - B1 → User C → Assistant C1
 * - B2 → User C' → Assistant C'1
 */
export const messages = pgTable(
  'user_messages',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    threadId: uuid('thread_id')
      .notNull()
      .references(() => threads.id),
    userId: text('user_id')
      .notNull()
      .references(() => user.id),
    /**
     * 父 assistant 消息 ID
     * - null 表示这是对话的第一条用户消息
     * - 指向上一轮的 assistant 回复，表示基于该回复继续对话
     */
    parentAssistantId: uuid('parent_assistant_id'),
    /**
     * 分叉索引 - 同一个 parentAssistantId 下的不同分叉
     * - 0: 首次/原始消息
     * - 1, 2, 3...: 用户重新输入产生的分叉
     */
    branchIndex: integer('branch_index').notNull().default(0),
    content: text('content').notNull(),
    attachments: jsonb('attachments').$type<Attachment[]>().default([]),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    deletedAt: timestamp('deleted_at', { withTimezone: true }),
  },
  (table) => [
    index('messages_thread_id_idx').on(table.threadId),
    index('messages_user_id_idx').on(table.userId),
    index('messages_parent_assistant_id_idx').on(table.parentAssistantId),
    index('messages_parent_assistant_branch_idx').on(table.parentAssistantId, table.branchIndex),
    index('messages_created_at_idx').on(table.createdAt),
    index('messages_deleted_at_idx').on(table.deletedAt),
  ],
)

/**
 * AI 助手消息表 - 存储 AI 回复
 *
 * 每个 assistant 消息对应一个用户消息的回复。
 * 同一个用户消息可以有多个 assistant 回复（重新生成）。
 */
export const assistantMessages = pgTable(
  'assistant_messages',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /**
     * 关联的用户消息 ID - 这是对哪条用户消息的回复
     */
    messageId: uuid('message_id')
      .notNull()
      .references(() => messages.id),
    /**
     * 分支索引 - 同一个 messageId 下的不同回复（重新生成）
     * - 0: 首次回复
     * - 1, 2, 3...: 重新生成的回复
     */
    branchIndex: integer('branch_index').notNull().default(0),
    content: text('content').notNull(),
    model: text('model'), // 使用的模型名称，如 gpt-4, claude-3 等
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    finishedAt: timestamp('finished_at', { withTimezone: true }),
    deletedAt: timestamp('deleted_at', { withTimezone: true }),
  },
  (table) => [
    index('assistant_messages_message_id_idx').on(table.messageId),
    index('assistant_messages_message_branch_idx').on(table.messageId, table.branchIndex),
    index('assistant_messages_created_at_idx').on(table.createdAt),
    index('assistant_messages_finished_at_idx').on(table.finishedAt),
    index('assistant_messages_deleted_at_idx').on(table.deletedAt),
  ],
)

// Relations
export const messagesRelations = relations(messages, ({ one, many }) => ({
  thread: one(threads, { fields: [messages.threadId], references: [threads.id] }),
  user: one(user, { fields: [messages.userId], references: [user.id] }),
  parentAssistant: one(assistantMessages, {
    fields: [messages.parentAssistantId],
    references: [assistantMessages.id],
    relationName: 'assistantToChildMessages',
  }),
  assistantMessages: many(assistantMessages, { relationName: 'messageToAssistants' }),
}))

export const assistantMessagesRelations = relations(assistantMessages, ({ one, many }) => ({
  message: one(messages, {
    fields: [assistantMessages.messageId],
    references: [messages.id],
    relationName: 'messageToAssistants',
  }),
  childMessages: many(messages, { relationName: 'assistantToChildMessages' }),
}))

// Type exports
export type Message = typeof messages.$inferSelect
export type NewMessage = typeof messages.$inferInsert

export type AssistantMessage = typeof assistantMessages.$inferSelect
export type NewAssistantMessage = typeof assistantMessages.$inferInsert
