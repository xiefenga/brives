import type { ReactNode } from 'react'

export interface Attachment {
  id: string
  file: File
  previewUrl: string
  type: 'image' | 'file'
}

export interface PromptInputProps {
  /**
   * Current input value
   */
  value?: string
  /**
   * Default input value for uncontrolled mode
   */
  defaultValue?: string
  /**
   * Callback when input value changes
   */
  onValueChange?: (value: string) => void
  /**
   * Current attachments
   */
  attachments?: Attachment[]
  /**
   * Default attachments for uncontrolled mode
   */
  defaultAttachments?: Attachment[]
  /**
   * Callback when attachments change
   */
  onAttachmentsChange?: (attachments: Attachment[]) => void
  /**
   * Callback when submit is triggered (e.g. Enter key)
   */
  onSubmit?: (input: { text: string; attachments?: Attachment[] }) => void
  /**
   * File types to accept for upload
   * @default "image/*"
   */
  accept?: string
  /**
   * Custom validation for files. Return true if valid, false or error message if invalid.
   */
  validateAttachment?: (file: File) => boolean | string | Promise<boolean | string>
  /**
   * Slot for additional buttons/actions in the bottom toolbar
   */
  actionsSlot?: ReactNode
  /**
   * Whether the input is in a loading/submitting state
   */
  loading?: boolean
  /**
   * Placeholder text
   */
  placeholder?: string
  /**
   * Class name for the container
   */
  className?: string
}
