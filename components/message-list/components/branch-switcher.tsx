'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'

import { cn } from '~/lib/utils'
import { Button } from '~/components/ui/button'

import type { BranchSwitcherProps } from '../types'

/**
 * 分支切换器组件
 * 用于在消息的多个分支/版本之间切换
 */
const BranchSwitcher = ({ currentIndex, totalCount, onChange, className }: BranchSwitcherProps) => {
  // 如果只有一个分支，不显示切换器
  if (totalCount <= 1) return null

  const canGoPrev = currentIndex > 0
  const canGoNext = currentIndex < totalCount - 1

  const handlePrev = () => {
    if (canGoPrev) {
      onChange?.(currentIndex - 1)
    }
  }

  const handleNext = () => {
    if (canGoNext) {
      onChange?.(currentIndex + 1)
    }
  }

  return (
    <div className={cn('flex items-center gap-0.5', className)}>
      {/* 上一个分支 */}
      <Button
        variant="ghost"
        size="icon"
        className={cn('text-muted-foreground size-6 cursor-pointer', !canGoPrev && 'cursor-not-allowed opacity-30')}
        onClick={handlePrev}
        disabled={!canGoPrev}
      >
        <ChevronLeft className="size-3.5" />
      </Button>

      {/* 当前位置指示 */}
      <span className="text-muted-foreground min-w-[36px] text-center text-xs tabular-nums">
        {currentIndex + 1} / {totalCount}
      </span>

      {/* 下一个分支 */}
      <Button
        variant="ghost"
        size="icon"
        className={cn('text-muted-foreground size-6 cursor-pointer', !canGoNext && 'cursor-not-allowed opacity-30')}
        onClick={handleNext}
        disabled={!canGoNext}
      >
        <ChevronRight className="size-3.5" />
      </Button>

    </div>
  )
}

export default BranchSwitcher

