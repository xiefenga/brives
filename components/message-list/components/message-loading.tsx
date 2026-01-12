'use client'

import { cn } from '~/lib/utils'

import { getSkeletonAnimationStyle } from '../helpers'

/**
 * 消息加载骨架屏组件
 * 在加载历史消息时显示
 */
const MessageLoading = () => {
  return (
    <div className="space-y-6 px-4 py-4">
      {/* AI 消息骨架 */}
      <div className="animate-in fade-in flex gap-3" style={getSkeletonAnimationStyle(0)}>
        <div className="bg-muted size-8 shrink-0 animate-pulse rounded-full" />
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2">
            <div className="bg-muted h-3 w-20 animate-pulse rounded" />
            <div className="bg-muted h-3 w-12 animate-pulse rounded" />
          </div>
          <div className="bg-muted max-w-[70%] animate-pulse rounded-2xl rounded-tl-sm px-4 py-3">
            <div className="space-y-2">
              <div className="bg-muted-foreground/20 h-3 w-full rounded" />
              <div className="bg-muted-foreground/20 h-3 w-4/5 rounded" />
              <div className="bg-muted-foreground/20 h-3 w-3/5 rounded" />
            </div>
          </div>
        </div>
      </div>

      {/* 用户消息骨架 */}
      <div className="animate-in fade-in flex flex-row-reverse gap-3" style={getSkeletonAnimationStyle(1)}>
        <div className="bg-muted size-8 shrink-0 animate-pulse rounded-full" />
        <div className="flex flex-col items-end space-y-2">
          <div className="flex flex-row-reverse items-center gap-2">
            <div className="bg-muted h-3 w-12 animate-pulse rounded" />
            <div className="bg-muted h-3 w-12 animate-pulse rounded" />
          </div>
          <div className="bg-primary/50 max-w-[70%] animate-pulse rounded-2xl rounded-tr-sm px-4 py-3">
            <div className="space-y-2">
              <div className="bg-primary-foreground/20 h-3 w-32 rounded" />
            </div>
          </div>
        </div>
      </div>

      {/* AI 消息骨架 */}
      <div className="animate-in fade-in flex gap-3" style={getSkeletonAnimationStyle(2)}>
        <div className="bg-muted size-8 shrink-0 animate-pulse rounded-full" />
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2">
            <div className="bg-muted h-3 w-20 animate-pulse rounded" />
            <div className="bg-muted h-3 w-12 animate-pulse rounded" />
          </div>
          <div className="bg-muted max-w-[70%] animate-pulse rounded-2xl rounded-tl-sm px-4 py-3">
            <div className="space-y-2">
              <div className="bg-muted-foreground/20 h-3 w-full rounded" />
              <div className="bg-muted-foreground/20 h-3 w-5/6 rounded" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MessageLoading

