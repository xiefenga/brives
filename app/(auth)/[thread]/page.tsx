'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'

import MessageList from '~/components/message-list'
import PromptInput from '~/components/prompt-input/prompt-input'

import { useChat } from '~/features/thread/hooks/use-chat'

import type { Message } from '~/components/message-list'
import type { Attachment } from '~/components/prompt-input'

/**
 * API 返回的消息格式
 */
interface ApiMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  attachments?: { id: string; type: string; url: string; name: string }[]
  createdAt: number
  branchInfo?: { currentIndex: number; totalCount: number }
}

/**
 * 获取 thread 详情和消息历史
 */
async function fetchThreadMessages(threadId: string): Promise<{
  messages: Message[]
  lastMessageId?: string
} | null> {
  try {
    const response = await fetch(`/api/threads/${threadId}`)
    if (!response.ok) {
      if (response.status === 404) {
        return null
      }
      throw new Error('Failed to fetch thread')
    }

    const data: {
      thread: { id: string; title: string }
      messages: ApiMessage[]
      lastMessageId?: string
    } = await response.json()

    // 转换消息格式
    const messages: Message[] = data.messages.map((msg) => ({
      id: msg.id,
      role: msg.role,
      content: msg.content,
      attachments: msg.attachments?.map((att) => ({
        id: att.id,
        type: att.type as 'image' | 'file',
        url: att.url,
        name: att.name,
      })),
      createdAt: msg.createdAt,
      status: 'complete' as const,
      branchInfo: msg.branchInfo,
    }))

    return {
      messages,
      lastMessageId: data.lastMessageId ?? undefined,
    }
  } catch (error) {
    console.error('Error fetching thread messages:', error)
    return null
  }
}

const ThreadPage = () => {
  const params = useParams()
  const router = useRouter()
  const [attachments, setAttachments] = useState<Attachment[]>([])
  const [isLoadingHistory, setIsLoadingHistory] = useState(false)

  // 从 URL 获取 threadId（如果是 'new' 则表示新对话）
  const urlThreadId = params.thread as string
  const isNewThread = urlThreadId === 'new'

  const { messages, input, setInput, isLoading, sendMessage, stop, reload, setMessagesFromHistory } = useChat({
    api: '/api/chat',
    threadId: isNewThread ? undefined : urlThreadId,
    onThreadCreated: (newThreadId) => {
      // 新对话创建后，更新 URL
      router.replace(`/${newThreadId}`)
    },
  })

  // 加载历史消息
  useEffect(() => {
    if (isNewThread) return

    const loadHistory = async () => {
      setIsLoadingHistory(true)
      const result = await fetchThreadMessages(urlThreadId)

      if (result) {
        setMessagesFromHistory(result.messages, result.lastMessageId)
      } else {
        // Thread 不存在，跳转到新对话
        router.replace('/new')
      }

      setIsLoadingHistory(false)
    }

    loadHistory()
  }, [urlThreadId, isNewThread, setMessagesFromHistory, router])

  // 处理提交
  const handleSubmit = async ({ text, attachments: submitAttachments }: { text: string; attachments?: Attachment[] }) => {
    if (!text.trim() && (!submitAttachments || submitAttachments.length === 0)) return

    await sendMessage(text, submitAttachments)
    setInput('')
    setAttachments([])
  }

  return (
    <div className="flex size-full flex-col">
      {/* 消息列表区域 */}
      <div className="flex-1 overflow-hidden">
        <MessageList
          messages={messages}
          isLoading={isLoadingHistory}
          isStreaming={isLoading}
          onCopy={(msg) => navigator.clipboard.writeText(msg.content)}
          onRegenerate={() => reload()}
          className="h-full"
          emptyText="开始一段新的对话吧"
        />
      </div>

      {/* 底部输入区域 */}
      <div className="border-border/40 shrink-0 border-t p-4">
        <div className="mx-auto max-w-3xl">
          <PromptInput
            value={input}
            attachments={attachments}
            onValueChange={setInput}
            onAttachmentsChange={setAttachments}
            placeholder="输入消息..."
            loading={isLoading}
            onSubmit={handleSubmit}
          />

          {/* 停止生成按钮 */}
          {isLoading && (
            <div className="mt-2 flex justify-center">
              <button onClick={stop} className="text-muted-foreground hover:text-foreground text-sm underline">
                停止生成
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ThreadPage
