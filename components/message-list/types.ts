import type { ReactNode } from 'react'

/** 消息发送者角色 */
export type MessageRole = 'user' | 'assistant' | 'system'

/** 消息状态 */
export type MessageStatus = 'pending' | 'streaming' | 'complete' | 'error'

/** 消息附件类型 */
export interface MessageAttachment {
  id: string
  type: 'image' | 'file'
  url: string
  name?: string
  /** 文件大小（字节） */
  size?: number
}

/**
 * 分支信息
 * 用于用户消息分叉和 AI 回复多版本
 */
export interface BranchInfo {
  /** 当前分支索引（从 0 开始） */
  currentIndex: number
  /** 总分支数量 */
  totalCount: number
}

/** 单条消息数据类型 */
export interface Message {
  id: string
  /** 消息角色 */
  role: MessageRole
  /** 消息内容（支持 Markdown） */
  content: string
  /** 消息附件 */
  attachments?: MessageAttachment[]
  /** 创建时间戳（毫秒） */
  createdAt: number
  /** 消息状态 */
  status?: MessageStatus
  /** 错误信息（当 status 为 error 时） */
  error?: string
  /**
   * 分支信息
   * - 用户消息：同一个 parentId 下的不同分叉
   * - AI 消息：同一个 messageId 下的不同回复版本
   */
  branchInfo?: BranchInfo
}

/** 用户信息类型 */
export interface UserInfo {
  name?: string
  avatar?: string
}

/** 消息列表组件 Props */
export interface MessageListProps {
  /** 消息列表数据 */
  messages?: Message[]
  /** 是否正在加载历史消息 */
  isLoading?: boolean
  /** 是否正在流式输出 */
  isStreaming?: boolean
  /** 当前用户信息 */
  userInfo?: UserInfo
  /** AI 助手名称 */
  assistantName?: string
  /** AI 助手头像 */
  assistantAvatar?: ReactNode
  /** 复制消息回调 */
  onCopy?: (message: Message) => void
  /** 重新生成回调 */
  onRegenerate?: (message: Message) => void
  /** 编辑消息回调 */
  onEdit?: (message: Message) => void
  /** 删除消息回调 */
  onDelete?: (message: Message) => void
  /** 点击附件回调 */
  onAttachmentClick?: (attachment: MessageAttachment) => void
  /** 切换分支回调 */
  onBranchChange?: (message: Message, newIndex: number) => void
  /** 自定义类名 */
  className?: string
  /** 空状态提示文案 */
  emptyText?: string
}

/** 消息项组件 Props */
export interface MessageItemProps {
  message: Message
  /** 是否为当前用户发送的消息 */
  isUser: boolean
  /** 用户信息 */
  userInfo?: UserInfo
  /** AI 助手名称 */
  assistantName?: string
  /** AI 助手头像 */
  assistantAvatar?: ReactNode
  /** 是否显示操作按钮 */
  showActions?: boolean
  /** 复制回调 */
  onCopy?: () => void
  /** 重新生成回调 */
  onRegenerate?: () => void
  /** 编辑回调 */
  onEdit?: () => void
  /** 删除回调 */
  onDelete?: () => void
  /** 点击附件回调 */
  onAttachmentClick?: (attachment: MessageAttachment) => void
  /** 切换分支回调 */
  onBranchChange?: (newIndex: number) => void
}

/** 分支切换器组件 Props */
export interface BranchSwitcherProps {
  /** 当前分支索引（从 0 开始） */
  currentIndex: number
  /** 总分支数量 */
  totalCount: number
  /** 切换分支回调 */
  onChange?: (newIndex: number) => void
  /** 自定义类名 */
  className?: string
}

/** 消息操作按钮 Props */
export interface MessageActionsProps {
  isUser: boolean
  onCopy?: () => void
  onRegenerate?: () => void
  onEdit?: () => void
  onDelete?: () => void
}
