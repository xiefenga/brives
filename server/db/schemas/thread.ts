import { pgTable, text, timestamp, uuid, index } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

import { user } from './auth'

export const threads = pgTable(
  'threads',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id),
    title: text('title').notNull(),
    /**
     * 当前活跃的 assistant 消息 ID
     * - 指向当前对话分支的最后一条 assistant 回复
     * - 从这个 assistant 可以向上遍历完整对话路径：
     *   assistant → message (via messageId) → parentAssistant → ...
     * - null 表示空对话或最后一条消息还没有 AI 回复
     */
    activeAssistantId: uuid('active_assistant_id'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
    deletedAt: timestamp('deleted_at', { withTimezone: true }),
  },
  (table) => [
    index('threads_user_id_idx').on(table.userId),
    index('threads_active_assistant_id_idx').on(table.activeAssistantId),
    index('threads_deleted_at_idx').on(table.deletedAt),
  ],
)

export const threadsRelations = relations(threads, ({ one }) => ({
  user: one(user, { fields: [threads.userId], references: [user.id] }),
}))

export type Thread = typeof threads.$inferSelect
export type NewThread = typeof threads.$inferInsert
