'use client'

import { match } from 'ts-pattern'
import { useRef, useEffect } from 'react'
import { MessageSquareText } from 'lucide-react'

import { cn } from '~/lib/utils'

import MessageItem from './components/message-item'
import MessageLoading from './components/message-loading'

import { getMessageAnimationStyle } from './helpers'

import type { MessageListProps, Message } from './types'

/**
 * 消息列表组件
 * 展示 LLM 对话的消息列表，支持用户消息和 AI 回复
 */
const MessageList = ({
  messages = [],
  isLoading = false,
  isStreaming = false,
  userInfo,
  assistantName = 'AI Assistant',
  assistantAvatar,
  onCopy,
  onRegenerate,
  onEdit,
  onDelete,
  onAttachmentClick,
  onBranchChange,
  className,
  emptyText = '开始一段新的对话吧',
}: MessageListProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  // 自动滚动到底部（新消息或流式输出时）
  useEffect(() => {
    if (messages.length > 0 || isStreaming) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, isStreaming])

  // 判断消息是否为用户发送
  const isUserMessage = (message: Message) => message.role === 'user'

  return (
    <div ref={containerRef} className={cn('flex h-full flex-col overflow-y-auto', className)}>
      {match({ isLoading, hasMessages: messages.length > 0 })
        .with({ isLoading: true }, () => <MessageLoading />)
        .with({ isLoading: false, hasMessages: false }, () => (
          // 空状态
          <div className="flex flex-1 flex-col items-center justify-center px-4 py-16">
            <div className="bg-muted mb-4 rounded-full p-4">
              <MessageSquareText className="text-muted-foreground size-8" />
            </div>
            <p className="text-muted-foreground text-center text-sm">{emptyText}</p>
          </div>
        ))
        .with({ isLoading: false, hasMessages: true }, () => (
          // 消息列表
          <div className="flex-1 space-y-1">
            {messages.map((message, index) => (
              <div key={message.id} className="animate-in fade-in slide-in-from-bottom-2" style={getMessageAnimationStyle(index)}>
                <MessageItem
                  message={message}
                  isUser={isUserMessage(message)}
                  userInfo={userInfo}
                  assistantName={assistantName}
                  assistantAvatar={assistantAvatar}
                  onCopy={() => onCopy?.(message)}
                  onRegenerate={() => onRegenerate?.(message)}
                  onEdit={() => onEdit?.(message)}
                  onDelete={() => onDelete?.(message)}
                  onAttachmentClick={onAttachmentClick}
                  onBranchChange={(newIndex) => onBranchChange?.(message, newIndex)}
                />
              </div>
            ))}
          </div>
        ))
        .exhaustive()}

      {/* 滚动锚点 */}
      <div ref={bottomRef} />
    </div>
  )
}

export default MessageList
