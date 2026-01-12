'use client'

import { WebPreview, WebPreviewBody, WebPreviewConsole, WebPreviewNavigation, WebPreviewNavigationButton, WebPreviewUrl } from '~/components/ai-elements/web-preview'
import { ArrowLeftIcon, ArrowRightIcon, ExternalLinkIcon, Maximize2Icon, MousePointerClickIcon, RefreshCcwIcon } from 'lucide-react'
import { useState } from 'react'

const exampleLogs = [
  {
    level: 'log' as const,
    message: 'Page loaded successfully',
    timestamp: new Date(Date.now() - 10_000),
  },
  {
    level: 'warn' as const,
    message: 'Deprecated API usage detected',
    timestamp: new Date(Date.now() - 5000),
  },
  {
    level: 'error' as const,
    message: 'Failed to load resource',
    timestamp: new Date(),
  },
]

interface Props {
  className?: string
}

const RenderPreview = ({ className }: Props) => {
  const [fullscreen, setFullscreen] = useState(false)

  return (
    <WebPreview className={className} defaultUrl="/" onUrlChange={(url) => console.log('URL changed to:', url)}>
      <WebPreviewNavigation>
        <WebPreviewNavigationButton onClick={() => console.log('Go back')} tooltip="Go back">
          <ArrowLeftIcon className="size-4" />
        </WebPreviewNavigationButton>
        <WebPreviewNavigationButton onClick={() => console.log('Go forward')} tooltip="Go forward">
          <ArrowRightIcon className="size-4" />
        </WebPreviewNavigationButton>
        <WebPreviewNavigationButton onClick={() => console.log('Reload')} tooltip="Reload">
          <RefreshCcwIcon className="size-4" />
        </WebPreviewNavigationButton>
        <WebPreviewUrl />
        <WebPreviewNavigationButton onClick={() => console.log('Select')} tooltip="Select">
          <MousePointerClickIcon className="size-4" />
        </WebPreviewNavigationButton>
        <WebPreviewNavigationButton onClick={() => console.log('Open in new tab')} tooltip="Open in new tab">
          <ExternalLinkIcon className="size-4" />
        </WebPreviewNavigationButton>
        <WebPreviewNavigationButton onClick={() => setFullscreen(!fullscreen)} tooltip="Maximize">
          <Maximize2Icon className="size-4" />
        </WebPreviewNavigationButton>
      </WebPreviewNavigation>

      <WebPreviewBody src="/preview" />

      <WebPreviewConsole logs={exampleLogs} />
    </WebPreview>
  )
}

export default RenderPreview
