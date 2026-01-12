import Link from 'next/link'
import { useRef, useEffect } from 'react'
import { MoreHorizontal, Pencil, Trash2, MessageSquare } from 'lucide-react'

import { Input } from '~/components/ui/input'
import { Button } from '~/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '~/components/ui/dropdown-menu'

import { cn } from '~/lib/utils'
import type { ThreadItemProps } from '../types'

const ThreadItem = ({ thread, isActive, isEditing, editTitle, onTitleChange, onStartEdit, onCancelEdit, onConfirmEdit, onDelete }: ThreadItemProps) => {
  const inputRef = useRef<HTMLInputElement>(null)

  // 进入编辑模式时聚焦输入框
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  // 处理键盘事件
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      onConfirmEdit()
    } else if (e.key === 'Escape') {
      onCancelEdit()
    }
  }

  return (
    <div
      className={cn(
        'group relative flex items-center gap-2 rounded-lg px-3 py-2 transition-all duration-200',
        isActive ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:bg-background/50 hover:text-foreground',
      )}
    >
      {isEditing ? (
        // 编辑模式
        <Input ref={inputRef} value={editTitle} onChange={(e) => onTitleChange(e.target.value)} onKeyDown={handleKeyDown} onBlur={onConfirmEdit} className="h-7 flex-1 text-sm" />
      ) : (
        // 展示模式
        <>
          <Link href={`/${thread.id}`} className="flex flex-1 items-center gap-2 overflow-hidden">
            <span className="truncate text-sm">{thread.title}</span>
          </Link>

          {/* 操作按钮 */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                className={cn('size-7 shrink-0 cursor-pointer opacity-0 transition-opacity group-hover:opacity-100', isActive && 'opacity-100')}
              >
                <MoreHorizontal className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36">
              <DropdownMenuItem onClick={onStartEdit}>
                <Pencil className="size-4" />
                <span>重命名</span>
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onClick={onDelete}>
                <Trash2 className="size-4" />
                <span>删除</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      )}
    </div>
  )
}

export default ThreadItem
