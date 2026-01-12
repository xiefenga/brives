'use client'

import { useState } from 'react'
import { Copy, Check, RefreshCw, Pencil, Trash2, FileText, Loader2, Link2 } from 'lucide-react'
import Image from 'next/image'

import { cn } from '~/lib/utils'
import { Button } from '~/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '~/components/ui/tooltip'

import BranchSwitcher from './branch-switcher'

import { formatMessageTime, formatFileSize, isImageAttachment, canEditMessage, canRegenerateMessage, copyToClipboard } from '../helpers'

import type { MessageItemProps, MessageAttachment } from '../types'

/**
 * 消息项组件
 * 展示单条对话消息，包含头像、内容、附件和操作按钮
 */
const MessageItem = ({
  message,
  isUser,
  userInfo,
  assistantName = 'AI Assistant',
  assistantAvatar,
  showActions = true,
  onCopy,
  onRegenerate,
  onEdit,
  onDelete,
  onAttachmentClick,
  onBranchChange,
}: MessageItemProps) => {
  const [copied, setCopied] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

  const isStreaming = message.status === 'streaming'
  const isPending = message.status === 'pending'
  const isError = message.status === 'error'
  const hasBranches = message.branchInfo && message.branchInfo.totalCount > 1

  // 处理复制操作
  const handleCopy = async () => {
    const success = await copyToClipboard(message.content)
    if (success) {
      setCopied(true)
      onCopy?.()
      setTimeout(() => setCopied(false), 2000)
    }
  }

  // 渲染附件
  const renderAttachments = () => {
    if (!message.attachments?.length) return null

    return (
      <div className="mt-3 flex flex-wrap gap-2">
        {message.attachments.map((attachment) => (
          <div
            key={attachment.id}
            className={cn('group/attachment cursor-pointer overflow-hidden rounded-lg border transition-all hover:border-primary/50', isImageAttachment(attachment) ? 'max-w-[200px]' : 'flex items-center gap-2 px-3 py-2')}
            onClick={() => onAttachmentClick?.(attachment)}
          >
            {isImageAttachment(attachment) ? (
              <Image src={attachment.url} alt={attachment.name || 'Image'} width={200} height={150} className="h-auto w-full object-cover transition-transform group-hover/attachment:scale-105" />
            ) : (
              <>
                <FileText className="text-muted-foreground size-4" />
                <div className="flex flex-col">
                  <span className="text-foreground max-w-[150px] truncate text-sm">{attachment.name || '文件'}</span>
                  {attachment.size && <span className="text-muted-foreground text-xs">{formatFileSize(attachment.size)}</span>}
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    )
  }

  // 渲染用户消息操作栏
  const renderUserActions = () => {
    if (!showActions || isPending) return null

    return (
      <div className={cn('mt-2 flex items-center justify-end gap-1 transition-opacity duration-200', isHovered || hasBranches ? 'opacity-100' : 'opacity-0')}>
        {/* 时间 */}
        <span className="text-muted-foreground mr-1 text-xs">{formatMessageTime(message.createdAt)}</span>

        {/* 链接按钮 */}
        <TooltipProvider delayDuration={300}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground size-7 cursor-pointer">
                <Link2 className="size-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p>复制链接</p>
            </TooltipContent>
          </Tooltip>

          {/* 编辑按钮 */}
          {canEditMessage(message) && onEdit && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground size-7 cursor-pointer" onClick={onEdit}>
                  <Pencil className="size-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p>编辑</p>
              </TooltipContent>
            </Tooltip>
          )}

          {/* 删除按钮 */}
          {onDelete && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive size-7 cursor-pointer" onClick={onDelete}>
                  <Trash2 className="size-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p>删除</p>
              </TooltipContent>
            </Tooltip>
          )}
        </TooltipProvider>

        {/* 分支切换器 */}
        {message.branchInfo && (
          <BranchSwitcher currentIndex={message.branchInfo.currentIndex} totalCount={message.branchInfo.totalCount} onChange={onBranchChange} className="ml-1" />
        )}
      </div>
    )
  }

  // 渲染 AI 消息操作栏
  const renderAssistantActions = () => {
    if (!showActions || isPending || isStreaming) return null

    return (
      <div className={cn('mt-3 flex items-center gap-1 transition-opacity duration-200', isHovered || hasBranches ? 'opacity-100' : 'opacity-0')}>
        <TooltipProvider delayDuration={300}>
          {/* 复制按钮 */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground size-7 cursor-pointer" onClick={handleCopy}>
                {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p>{copied ? '已复制' : '复制'}</p>
            </TooltipContent>
          </Tooltip>

          {/* 重新生成按钮 */}
          {canRegenerateMessage(message) && onRegenerate && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground size-7 cursor-pointer" onClick={onRegenerate}>
                  <RefreshCw className="size-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p>重新生成</p>
              </TooltipContent>
            </Tooltip>
          )}

          {/* 删除按钮 */}
          {onDelete && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive size-7 cursor-pointer" onClick={onDelete}>
                  <Trash2 className="size-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p>删除</p>
              </TooltipContent>
            </Tooltip>
          )}
        </TooltipProvider>

        {/* 分支切换器（AI 回复版本） */}
        {message.branchInfo && (
          <BranchSwitcher currentIndex={message.branchInfo.currentIndex} totalCount={message.branchInfo.totalCount} onChange={onBranchChange} className="ml-1" />
        )}
      </div>
    )
  }

  // 用户消息样式
  if (isUser) {
    return (
      <div className="group flex flex-col items-end px-4 py-3" onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)}>
        {/* 用户消息气泡 */}
        <div className="bg-secondary text-secondary-foreground max-w-[75%] rounded-2xl rounded-tr-sm px-4 py-2.5">
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
        </div>

        {/* 附件 */}
        {renderAttachments()}

        {/* 操作栏 */}
        {renderUserActions()}
      </div>
    )
  }

  // AI 消息样式
  return (
    <div className="group flex flex-col px-4 py-4" onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)}>
      {/* 消息内容区域 */}
      <div className="flex max-w-[85%] flex-col items-start">
        {/* 消息内容 */}
        <div className={cn('text-foreground', isError && 'border-destructive/50 bg-destructive/10 rounded-lg border p-3')}>
          {/* 加载状态 */}
          {isPending && (
            <div className="flex items-center gap-2">
              <Loader2 className="size-4 animate-spin" />
              <span className="text-muted-foreground text-sm">思考中...</span>
            </div>
          )}

          {/* 流式输出状态 */}
          {isStreaming && (
            <div className="space-y-1">
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
              <span className="inline-block size-2 animate-pulse rounded-full bg-current opacity-70" />
            </div>
          )}

          {/* 正常内容 */}
          {!isPending && !isStreaming && <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>}

          {/* 错误状态 */}
          {isError && message.error && <p className="text-destructive mt-1 text-xs">{message.error}</p>}
        </div>

        {/* 附件 */}
        {renderAttachments()}

        {/* 操作栏 */}
        {renderAssistantActions()}
      </div>
    </div>
  )
}

export default MessageItem
