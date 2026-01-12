'use client'

import { useState } from 'react'
import { Camera, Figma, FolderUp, LayoutTemplate, ChevronRight } from 'lucide-react'

import PromptInput from '~/components/prompt-input/prompt-input'
import { Button } from '~/components/ui/button'

import type { Attachment } from '~/components/prompt-input'

const quickActions = [
  { icon: Camera, label: 'Clone a Screenshot' },
  { icon: Figma, label: 'Import from Figma' },
  { icon: FolderUp, label: 'Upload a Project' },
  { icon: LayoutTemplate, label: 'Landing Page' },
]

const generatorItems = [
  {
    title: 'Minecraft World',
    image: 'https://images.unsplash.com/photo-1587590227264-0ac64ce63ce8?w=400&h=300&fit=crop',
  },
  {
    title: 'Dashboard UI',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=300&fit=crop',
  },
  {
    title: 'Dark Theme App',
    image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400&h=300&fit=crop',
  },
]

const HomePage = () => {
  const [message, setMessage] = useState('')
  const [attachments, setAttachments] = useState<Attachment[]>([])

  return (
    <div className="flex w-full flex-1 flex-col overflow-y-auto px-4 pt-16 pb-8 sm:px-8">
      {/* 主内容区域 */}
      <div className="mx-auto w-full max-w-3xl space-y-8">
        {/* 大标题 */}
        <h1 className="text-foreground text-center text-4xl font-bold tracking-tight sm:text-5xl">What do you want to Generate?</h1>

        {/* 输入框 */}
        <PromptInput
          value={message}
          attachments={attachments}
          onValueChange={setMessage}
          onAttachmentsChange={setAttachments}
          placeholder="Create stunning apps & websites by chatting with AI."
          onSubmit={({ text, attachments }) => {
            console.log('提交内容', { text, attachments })
            setMessage('')
            setAttachments([])
          }}
        />

        {/* 快捷操作按钮 */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          {quickActions.map(({ icon: Icon, label }) => (
            <Button key={label} variant="outline" className="h-10 cursor-pointer gap-2 rounded-full px-4">
              <Icon className="size-4" />
              <span className="text-sm">{label}</span>
            </Button>
          ))}
        </div>
      </div>

      {/* Generators 区块 */}
      <div className="mx-auto mt-16 w-full max-w-5xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-foreground text-lg font-semibold">Generators</h2>
            {/* <p className="text-muted-foreground text-sm">Explore what the community is building with v0.</p> */}
          </div>
          <Button variant="ghost" className="text-muted-foreground hover:text-foreground gap-1">
            Browse All
            <ChevronRight className="size-4" />
          </Button>
        </div>

        {/* 展示卡片 */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {generatorItems.map((item) => (
            <div key={item.title} className="group bg-muted/50 hover:bg-muted relative aspect-video cursor-pointer overflow-hidden rounded-xl transition-colors">
              <img src={item.image} alt={item.title} className="size-full object-cover opacity-80 transition-opacity group-hover:opacity-100" />
              <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-3 left-3">
                <span className="text-sm font-medium text-white">{item.title}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default HomePage
