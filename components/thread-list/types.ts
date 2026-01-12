/** 对话线程数据类型 */
export interface Thread {
  id: string
  title: string
  /** 创建时间戳（毫秒） */
  createdAt: number
  /** 更新时间戳（毫秒） */
  updatedAt: number
}

export interface ThreadListProps {
  threads?: Thread[]
  isLoading?: boolean
  activeThreadId?: string | null
  onNewChat?: () => void
  onRename?: (id: string, title: string) => void | Promise<void>
  onDelete?: (id: string) => void | Promise<void>
}

/** ThreadItem 组件 props */
export interface ThreadItemProps {
  thread: Thread
  isActive: boolean
  isEditing: boolean
  editTitle: string
  onTitleChange: (title: string) => void
  onStartEdit: () => void
  onCancelEdit: () => void
  onConfirmEdit: () => void
  onDelete: () => void
}

/** 编辑状态类型 */
export interface EditState {
  editingId: string | null
  editTitle: string
}
