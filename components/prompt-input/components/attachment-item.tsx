import Image from 'next/image'
import { X } from 'lucide-react'

import type { Attachment } from '../types'

interface AttachmentItemProps {
  attachment: Attachment
  onRemove: (id: string) => void
  onPreview?: (attachment: Attachment) => void
}

export function AttachmentItem({ attachment, onRemove, onPreview }: AttachmentItemProps) {
  if (attachment.type !== 'image') {
    // Placeholder for non-image files if implemented later
    return null
  }

  return (
    <div
      role="button"
      tabIndex={0}
      className="group border-border/70 bg-muted/60 text-muted-foreground hover:bg-muted focus-visible:ring-ring flex h-[22px] cursor-pointer items-center gap-1 rounded border px-1 text-xs focus-visible:ring-1 focus-visible:outline-none"
      onClick={() => onPreview?.(attachment)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onPreview?.(attachment)
        }
      }}
    >
      <div className="bg-background relative h-4 w-4 overflow-hidden rounded-[4px]">
        <Image draggable={false} src={attachment.previewUrl} alt="Attachment preview" className="h-full w-full object-cover" width={16} height={16} />
      </div>
      <span className="text-foreground max-w-[120px] truncate">{attachment.file.name}</span>
      <button
        type="button"
        className="text-muted-foreground hover:bg-background hover:text-foreground inline-flex h-4 w-4 cursor-pointer items-center justify-center rounded-full transition-colors"
        onClick={(e) => {
          e.stopPropagation()
          onRemove(attachment.id)
        }}
        aria-label="移除附件"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  )
}
