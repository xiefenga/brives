'use client'
import { useQuery } from '@tanstack/react-query'
import { useParams, useRouter } from 'next/navigation'

import ThreadList from '~/components/thread-list'

import { cn } from '~/lib/utils'
import { client } from '~/lib/hono-client'

interface Props {
  className?: string
}

const AsideThreadList = ({ className }: Props) => {
  const router = useRouter()
  const { thread } = useParams<{ thread: string }>()

  const { data: threads, isLoading } = useQuery({
    queryKey: ['threads'],
    queryFn: () => client.api.threads.$get().then((res) => res.json()),
  })

  return (
    <aside className={cn('py-2', className)}>
      <ThreadList
        threads={threads}
        isLoading={isLoading}
        activeThreadId={thread}
        onNewChat={() => router.push('/')}
        onRename={() => {
          //
        }}
        onDelete={() => {
          //
        }}
      />
    </aside>
  )
}

export default AsideThreadList
