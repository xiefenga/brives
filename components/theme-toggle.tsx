'use client'

import { useTheme } from 'next-themes'
import { Laptop, Sun, Moon } from 'lucide-react'

import { cn } from '~/lib/utils'
import { Tooltip, TooltipContent, TooltipTrigger } from '~/components/ui/tooltip'

const ThemeList = [
  {
    value: 'system',
    label: 'System',
    icon: <Laptop />,
  },
  {
    value: 'light',
    label: 'Light',
    icon: <Sun />,
  },
  {
    value: 'dark',
    label: 'Dark',
    icon: <Moon />,
  },
] as const

const ThemeToggle = () => {
  const { theme, setTheme } = useTheme()

  return (
    <div className="flex items-center gap-2">
      <div className="bg-secondary flex items-center rounded-full border">
        {ThemeList.map((item) => (
          <Tooltip key={item.value}>
            <TooltipTrigger>
              <span
                onClick={() => setTheme(item.value)}
                className={cn('flex size-6 cursor-pointer items-center justify-center rounded-full', theme === item.value ? 'bg-primary text-primary-foreground' : '')}
              >
                {item.icon}
              </span>
            </TooltipTrigger>
            <TooltipContent arrow={false} sideOffset={5}>
              <p>{item.label}</p>
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </div>
  )
}

export default ThemeToggle
