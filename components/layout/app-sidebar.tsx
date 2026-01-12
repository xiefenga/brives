import Header from './header'

import type { PropsWithChildren } from 'react'

/**
 * 应用侧边栏布局组件
 * 包含顶部 Header、左侧对话列表和主内容区域
 */
const AppSidebar = ({ children }: PropsWithChildren) => {
  return (
    <div className="bg-accent flex h-screen w-screen flex-col overflow-hidden">
      <Header />
      <div className="flex h-0 flex-1 gap-2 overflow-hidden px-2 pb-2">{children}</div>
    </div>
  )
}

export default AppSidebar
