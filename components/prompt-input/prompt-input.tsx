import Image from 'next/image'
import { Plus, ArrowUp } from 'lucide-react'
import { useRef, useState, useEffect } from 'react'

import { Button } from '~/components/ui/button'
import { Textarea } from '~/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '~/components/ui/dialog'

import { AttachmentItem } from './components/attachment-item'

import { cn } from '~/lib/utils'
import { processFiles, revokePreviewUrl } from './helpers'

import type React from 'react'
import type { Attachment, PromptInputProps } from './types'

const PromptInput = ({
  value: propValue,
  defaultValue = '',
  onValueChange,
  attachments: propAttachments,
  defaultAttachments = [],
  onAttachmentsChange,
  onSubmit,
  accept = 'image/*',
  validateAttachment,
  actionsSlot,
  loading = false,
  placeholder = '',
  className,
}: PromptInputProps) => {
  // Internal state for uncontrolled mode
  const [internalValue, setInternalValue] = useState(defaultValue)
  const [internalAttachments, setInternalAttachments] = useState<Attachment[]>(defaultAttachments)
  const [previewAttachment, setPreviewAttachment] = useState<Attachment | null>(null)

  const isControlledValue = propValue !== undefined
  const isControlledAttachments = propAttachments !== undefined

  const value = isControlledValue ? propValue : internalValue
  const attachments = isControlledAttachments ? propAttachments : internalAttachments

  const fileInputRef = useRef<HTMLInputElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      attachments?.forEach((att) => revokePreviewUrl(att.previewUrl))
    }
  }, [])

  useEffect(() => {
    if (previewAttachment && !(attachments || []).some((att) => att.id === previewAttachment.id)) {
      setPreviewAttachment(null)
    }
  }, [attachments, previewAttachment])

  const handleValueChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value
    if (!isControlledValue) {
      setInternalValue(newValue)
    }
    onValueChange?.(newValue)

    // Auto-resize textarea
    adjustTextareaHeight()
  }

  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = 'auto'
      textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`
    }
  }

  const handleFiles = async (files: File[]) => {
    const newAttachments = await processFiles(files, accept, validateAttachment)
    if (newAttachments.length > 0) {
      const updatedAttachments = [...(attachments || []), ...newAttachments]
      if (!isControlledAttachments) {
        setInternalAttachments(updatedAttachments)
      }
      onAttachmentsChange?.(updatedAttachments)
    }
  }

  const handlePaste = async (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items
    const files: File[] = []

    for (const item of items) {
      if (item.kind === 'file') {
        const file = item.getAsFile()
        if (file) {
          files.push(file)
        }
      }
    }

    if (files.length > 0) {
      // Prevent default paste behavior if files are being pasted
      // But we might want to allow text pasting too?
      // Usually if it's a file, we handle it. If it's text, we let it pass.
      e.preventDefault()
      await handleFiles(files)
    }
  }

  const handleRemoveAttachment = (id: string) => {
    const updatedAttachments = (attachments || []).filter((a) => a.id !== id)
    if (!isControlledAttachments) {
      setInternalAttachments(updatedAttachments)
    }
    onAttachmentsChange?.(updatedAttachments)

    if (previewAttachment?.id === id) {
      setPreviewAttachment(null)
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(Array.from(e.target.files))
    }
    // Reset input value so same file can be selected again
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleSubmit = () => {
    if (!value?.trim() && (!attachments || attachments.length === 0)) {
      return
    }

    onSubmit?.({ text: value, attachments: attachments })

    if (!isControlledValue) setInternalValue('')
    if (!isControlledAttachments) setInternalAttachments([])
    setPreviewAttachment(null)

    // Reset height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const handlePreviewAttachment = (attachment: Attachment) => {
    setPreviewAttachment(attachment)
  }

  const closePreview = () => {
    setPreviewAttachment(null)
  }

  return (
    <>
      <div className={cn('border-input bg-background focus-within:ring-ring w-full rounded-xl border shadow-sm transition-colors focus-within:ring-1', className)}>
        {/* Attachments Preview Area */}
        {attachments && attachments.length > 0 && (
          <div className="border-border/50 flex flex-wrap gap-2 border-b p-3">
            {attachments.map((att) => (
              <AttachmentItem key={att.id} attachment={att} onRemove={handleRemoveAttachment} onPreview={handlePreviewAttachment} />
            ))}
          </div>
        )}

        {/* Text Input Area */}
        <div className="p-3">
          <Textarea
            ref={textareaRef}
            value={value}
            onChange={handleValueChange}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            placeholder={placeholder}
            className="placeholder:text-muted-foreground min-h-[40px] w-full resize-none border-none bg-transparent p-0 shadow-none focus-visible:ring-0"
            rows={1}
          />
        </div>

        {/* Bottom Actions Bar */}
        <div className="flex items-center justify-between p-2 pt-0">
          <div className="flex items-center gap-2">
            {/* Upload Button */}
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-foreground h-8 w-8 cursor-pointer rounded-full"
              onClick={() => fileInputRef.current?.click()}
              type="button"
            >
              <Plus className="h-5 w-5" />
              <span className="sr-only">Add attachment</span>
            </Button>
            <input type="file" ref={fileInputRef} className="hidden" multiple accept={accept} onChange={handleFileSelect} />

            {/* Actions Slot (for future buttons) */}
            {actionsSlot}
          </div>

          <Button
            size="icon"
            className={cn('h-8 w-8 rounded-full transition-all', !value?.trim() && (!attachments || attachments.length === 0) ? 'opacity-50' : '')}
            disabled={loading || (!value?.trim() && (!attachments || attachments.length === 0))}
            onClick={handleSubmit}
          >
            <ArrowUp className="h-4 w-4" />
            <span className="sr-only">Send</span>
          </Button>
        </div>
      </div>

      <Dialog
        open={Boolean(previewAttachment)}
        onOpenChange={(open) => {
          if (!open) {
            closePreview()
          }
        }}
      >
        <DialogContent className="sm:max-w-3xl">
          {previewAttachment && (
            <>
              <DialogHeader>
                <DialogTitle className="text-base font-medium">{previewAttachment.file?.name ?? '图片预览'}</DialogTitle>
              </DialogHeader>
              <div className="bg-muted/30 rounded-lg border p-2">
                <Image
                  draggable={false}
                  src={previewAttachment.previewUrl}
                  alt={previewAttachment.file?.name ?? 'Attachment preview'}
                  width={800}
                  height={600}
                  className="max-h-[70vh] w-full object-contain"
                />
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}

export default PromptInput
