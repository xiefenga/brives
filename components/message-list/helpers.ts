import type { Message, MessageAttachment } from './types'

/**
 * 生成消息项入场动画延迟样式
 * @param index - 元素索引
 * @param baseDelay - 基础延迟时间（毫秒）
 * @returns CSS 样式对象
 */
export const getMessageAnimationStyle = (index: number, baseDelay = 50) => ({
  animationDelay: `${index * baseDelay}ms`,
})

/**
 * 格式化消息时间
 * @param timestamp - 时间戳（毫秒）
 * @returns 格式化后的时间字符串
 */
export const formatMessageTime = (timestamp: number): string => {
  const date = new Date(timestamp)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  // 1分钟内
  if (diffMins < 1) {
    return '刚刚'
  }

  // 1小时内
  if (diffMins < 60) {
    return `${diffMins}分钟前`
  }

  // 24小时内
  if (diffHours < 24) {
    return `${diffHours}小时前`
  }

  // 7天内
  if (diffDays < 7) {
    return `${diffDays}天前`
  }

  // 超过7天显示具体日期
  return date.toLocaleDateString('zh-CN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/**
 * 复制文本到剪贴板
 * @param text - 要复制的文本
 * @returns Promise<boolean> 是否复制成功
 */
export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // 降级方案：使用 execCommand
    try {
      const textarea = document.createElement('textarea')
      textarea.value = text
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      return true
    } catch {
      return false
    }
  }
}

/**
 * 获取用户名首字母作为头像占位符
 * @param name - 用户名
 * @returns 首字母或默认值
 */
export const getAvatarFallback = (name?: string): string => {
  if (!name) return 'U'
  // 处理中文名和英文名
  const trimmed = name.trim()
  if (!trimmed) return 'U'
  // 返回第一个字符（支持中文）
  return trimmed.charAt(0).toUpperCase()
}

/**
 * 格式化文件大小
 * @param bytes - 字节数
 * @returns 格式化后的文件大小字符串
 */
export const formatFileSize = (bytes?: number): string => {
  if (!bytes) return ''
  const units = ['B', 'KB', 'MB', 'GB']
  let size = bytes
  let unitIndex = 0
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024
    unitIndex++
  }
  return `${size.toFixed(unitIndex > 0 ? 1 : 0)} ${units[unitIndex]}`
}

/**
 * 检查附件是否为图片类型
 * @param attachment - 附件对象
 * @returns 是否为图片
 */
export const isImageAttachment = (attachment: MessageAttachment): boolean => {
  return attachment.type === 'image'
}

/**
 * 判断消息是否可以被编辑
 * @param message - 消息对象
 * @returns 是否可编辑
 */
export const canEditMessage = (message: Message): boolean => {
  return message.role === 'user' && message.status !== 'pending'
}

/**
 * 判断消息是否可以重新生成
 * @param message - 消息对象
 * @returns 是否可重新生成
 */
export const canRegenerateMessage = (message: Message): boolean => {
  return message.role === 'assistant' && message.status === 'complete'
}

/**
 * 生成骨架屏动画延迟样式
 * @param index - 元素索引
 * @param baseDelay - 基础延迟时间（毫秒）
 * @returns CSS 样式对象
 */
export const getSkeletonAnimationStyle = (index: number, baseDelay = 150) => ({
  animationDelay: `${index * baseDelay}ms`,
})

