'use client'

import { useState } from 'react'
import { match } from 'ts-pattern'
import { MessageSquare, Plus } from 'lucide-react'

import { Button } from '~/components/ui/button'

import ThreadItem from './components/thread-item'
import ThreadLoading from './components/thread-loading'

import { createInitialEditState, createEditingState, getItemAnimationStyle, isValidTitle, sanitizeTitle } from './helpers'

import type { Thread, ThreadListProps } from './types'

const ThreadList = ({ threads = [], isLoading = false, activeThreadId = null, onNewChat, onRename, onDelete }: ThreadListProps) => {
  const [editState, setEditState] = useState(createInitialEditState)

  const handleStartEdit = (thread: Thread) => {
    setEditState(createEditingState(thread.id, thread.title))
  }

  const handleCancelEdit = () => {
    setEditState(createInitialEditState())
  }

  const handleConfirmEdit = () => {
    if (editState.editingId && isValidTitle(editState.editTitle)) {
      onRename?.(editState.editingId, sanitizeTitle(editState.editTitle))
    }
    setEditState(createInitialEditState())
  }

  const handleTitleChange = (title: string) => {
    setEditState((prev) => ({ ...prev, editTitle: title }))
  }

  return (
    <div className="flex h-full flex-col gap-3">
      <Button variant="outline" className="w-full cursor-pointer justify-center gap-2 font-medium" onClick={onNewChat}>
        <Plus className="size-4" />
        <span>New Chat</span>
      </Button>

      <div className="flex-1 overflow-y-auto">
        {match({ isLoading, hasThreads: threads.length > 0 })
          .with({ isLoading: true }, () => <ThreadLoading />)
          .with({ isLoading: false, hasThreads: false }, () => (
            // 空状态
            <div className="text-muted-foreground px-3 py-8 text-center text-sm">
              <MessageSquare className="mx-auto mb-2 size-8 opacity-40" />
              <p>暂无对话记录</p>
              <p className="mt-1 text-xs">点击上方按钮开始新对话</p>
            </div>
          ))
          .with({ isLoading: false, hasThreads: true }, () => (
            // 对话列表
            <div className="space-y-0.5 px-1">
              {threads.map((thread, index) => (
                <div key={thread.id} className="animate-in fade-in slide-in-from-left-2" style={getItemAnimationStyle(index)}>
                  <ThreadItem
                    thread={thread}
                    isActive={thread.id === activeThreadId}
                    isEditing={thread.id === editState.editingId}
                    editTitle={editState.editTitle}
                    onTitleChange={handleTitleChange}
                    onStartEdit={() => handleStartEdit(thread)}
                    onCancelEdit={handleCancelEdit}
                    onConfirmEdit={handleConfirmEdit}
                    onDelete={() => onDelete?.(thread.id)}
                  />
                </div>
              ))}
            </div>
          ))
          .exhaustive()}
      </div>
    </div>
  )
}

export default ThreadList
