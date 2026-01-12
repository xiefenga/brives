'use client'

import { useState, useCallback, useRef } from 'react'

import type { Message } from '~/components/message-list'
import type { Attachment } from '~/components/prompt-input'

/**
 * 生成唯一 ID
 */
function generateId(): string {
  return Math.random().toString(36).substring(2, 15)
}

/**
 * 将 PromptInput 的附件转换为 API 请求格式
 */
async function convertAttachments(attachments: Attachment[]): Promise<{ name: string; contentType: string; url: string }[]> {
  const results: { name: string; contentType: string; url: string }[] = []

  for (const att of attachments) {
    if (att.type === 'image' && att.file) {
      const base64 = await fileToBase64(att.file)
      results.push({
        name: att.file.name,
        contentType: att.file.type,
        url: base64,
      })
    }
  }

  return results
}

/**
 * 将文件转换为 base64 data URL
 */
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

/**
 * API 消息格式
 */
interface ApiMessage {
  role: 'user' | 'assistant'
  content: string
  attachments?: { name: string; contentType: string; url: string }[]
}

/**
 * useChat hook 参数
 */
interface UseChatOptions {
  /** API 端点 */
  api?: string
  /** Thread ID（如果有） */
  threadId?: string
  /** 初始消息 */
  initialMessages?: Message[]
  /** 发送消息前回调 */
  onSend?: (message: Message) => void
  /** 收到响应后回调 */
  onResponse?: (message: Message) => void
  /** 错误回调 */
  onError?: (error: Error) => void
  /** Thread 创建回调 */
  onThreadCreated?: (threadId: string) => void
}

/**
 * 自定义 useChat hook
 * 管理聊天消息状态，支持流式响应、附件和数据入库
 */
export function useChat(options: UseChatOptions = {}) {
  const { api = '/api/chat', threadId: initialThreadId, initialMessages = [], onSend, onResponse, onError, onThreadCreated } = options

  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [threadId, setThreadId] = useState<string | undefined>(initialThreadId)

  const abortControllerRef = useRef<AbortController | null>(null)
  const lastUserMessageIdRef = useRef<string | null>(null)

  /**
   * 发送消息
   */
  const sendMessage = useCallback(
    async (content: string, attachments?: Attachment[]) => {
      if (!content.trim() && (!attachments || attachments.length === 0)) return

      setError(null)
      setIsLoading(true)

      // 创建用户消息
      const userMessageId = generateId()
      const userMessage: Message = {
        id: userMessageId,
        role: 'user',
        content,
        createdAt: Date.now(),
        status: 'complete',
        attachments: attachments?.map((att) => ({
          id: att.id,
          type: att.type,
          url: att.previewUrl,
          name: att.file?.name,
        })),
      }

      // 添加用户消息
      setMessages((prev) => [...prev, userMessage])
      onSend?.(userMessage)

      // 创建 AI 消息占位
      const assistantMessageId = generateId()
      const assistantMessage: Message = {
        id: assistantMessageId,
        role: 'assistant',
        content: '',
        createdAt: Date.now(),
        status: 'streaming',
      }

      setMessages((prev) => [...prev, assistantMessage])

      try {
        // 准备 API 请求
        const apiAttachments = attachments?.length ? await convertAttachments(attachments) : undefined

        const apiMessages: ApiMessage[] = [
          ...messages.map((msg) => ({
            role: msg.role as 'user' | 'assistant',
            content: msg.content,
          })),
          {
            role: 'user' as const,
            content,
            attachments: apiAttachments,
          },
        ]

        // 创建 AbortController
        abortControllerRef.current = new AbortController()

        // 发送请求
        const response = await fetch(api, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            threadId,
            messages: apiMessages,
            parentMessageId: lastUserMessageIdRef.current,
          }),
          signal: abortControllerRef.current.signal,
        })

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }

        // 获取新创建的 ID
        const newThreadId = response.headers.get('X-Thread-Id')
        const newMessageId = response.headers.get('X-Message-Id')

        if (newThreadId && !threadId) {
          setThreadId(newThreadId)
          onThreadCreated?.(newThreadId)
        }

        if (newMessageId) {
          lastUserMessageIdRef.current = newMessageId
        }

        // 读取流式响应
        const reader = response.body?.getReader()
        if (!reader) throw new Error('No response body')

        const decoder = new TextDecoder()
        let accumulatedContent = ''

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value, { stream: true })
          accumulatedContent += chunk

          // 更新 AI 消息内容
          setMessages((prev) =>
            prev.map((msg) => (msg.id === assistantMessageId ? { ...msg, content: accumulatedContent } : msg)),
          )
        }

        // 标记完成
        const completedMessage: Message = {
          id: assistantMessageId,
          role: 'assistant',
          content: accumulatedContent,
          createdAt: Date.now(),
          status: 'complete',
        }

        setMessages((prev) => prev.map((msg) => (msg.id === assistantMessageId ? completedMessage : msg)))

        onResponse?.(completedMessage)
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          // 用户取消
          setMessages((prev) => prev.map((msg) => (msg.id === assistantMessageId ? { ...msg, status: 'complete' } : msg)))
        } else {
          // 其他错误
          const errorMessage = err instanceof Error ? err.message : '发生错误'
          setError(err instanceof Error ? err : new Error(errorMessage))
          onError?.(err instanceof Error ? err : new Error(errorMessage))

          setMessages((prev) =>
            prev.map((msg) => (msg.id === assistantMessageId ? { ...msg, status: 'error', error: errorMessage } : msg)),
          )
        }
      } finally {
        setIsLoading(false)
        abortControllerRef.current = null
      }
    },
    [api, messages, threadId, onSend, onResponse, onError, onThreadCreated],
  )

  /**
   * 停止生成
   */
  const stop = useCallback(() => {
    abortControllerRef.current?.abort()
  }, [])

  /**
   * 重新生成最后一条 AI 回复
   */
  const reload = useCallback(async () => {
    if (!lastUserMessageIdRef.current) return

    // 找到最后一条 AI 消息
    const lastAssistantIndex = messages.findLastIndex((msg) => msg.role === 'assistant')
    if (lastAssistantIndex === -1) return

    setIsLoading(true)
    setError(null)

    // 创建新的 AI 消息占位
    const assistantMessageId = generateId()
    const assistantMessage: Message = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      createdAt: Date.now(),
      status: 'streaming',
    }

    // 替换最后一条 AI 消息
    setMessages((prev) => [...prev.slice(0, lastAssistantIndex), assistantMessage])

    try {
      abortControllerRef.current = new AbortController()

      const response = await fetch(`${api}/regenerate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messageId: lastUserMessageIdRef.current,
        }),
        signal: abortControllerRef.current.signal,
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const reader = response.body?.getReader()
      if (!reader) throw new Error('No response body')

      const decoder = new TextDecoder()
      let accumulatedContent = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        accumulatedContent += chunk

        setMessages((prev) =>
          prev.map((msg) => (msg.id === assistantMessageId ? { ...msg, content: accumulatedContent } : msg)),
        )
      }

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMessageId ? { ...msg, content: accumulatedContent, status: 'complete' } : msg,
        ),
      )
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        const errorMessage = err instanceof Error ? err.message : '发生错误'
        setError(err instanceof Error ? err : new Error(errorMessage))

        setMessages((prev) =>
          prev.map((msg) => (msg.id === assistantMessageId ? { ...msg, status: 'error', error: errorMessage } : msg)),
        )
      }
    } finally {
      setIsLoading(false)
      abortControllerRef.current = null
    }
  }, [api, messages])

  /**
   * 清空消息
   */
  const clear = useCallback(() => {
    setMessages([])
    setError(null)
    setThreadId(undefined)
    lastUserMessageIdRef.current = null
  }, [])

  /**
   * 设置消息（用于加载历史消息）
   */
  const setMessagesFromHistory = useCallback((historyMessages: Message[], lastMessageId?: string) => {
    setMessages(historyMessages)
    if (lastMessageId) {
      lastUserMessageIdRef.current = lastMessageId
    }
  }, [])

  return {
    messages,
    input,
    setInput,
    isLoading,
    error,
    threadId,
    sendMessage,
    stop,
    reload,
    clear,
    setMessagesFromHistory,
  }
}
