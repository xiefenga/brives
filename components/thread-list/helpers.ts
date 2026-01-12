import type { EditState } from './types'

/**
 * 创建初始编辑状态
 * @returns 初始编辑状态对象
 */
export const createInitialEditState = (): EditState => ({
  editingId: null,
  editTitle: '',
})

/**
 * 创建开始编辑的状态
 * @param id - 要编辑的对话 ID
 * @param title - 当前标题
 * @returns 编辑状态对象
 */
export const createEditingState = (id: string, title: string): EditState => ({
  editingId: id,
  editTitle: title,
})

/**
 * 生成骨架屏动画延迟样式
 * @param index - 元素索引
 * @param baseDelay - 基础延迟时间（毫秒）
 * @returns CSS 样式对象
 */
export const getSkeletonAnimationStyle = (index: number, baseDelay = 100) => ({
  animationDelay: `${index * baseDelay}ms`,
})

/**
 * 生成列表项入场动画延迟样式
 * @param index - 元素索引
 * @param baseDelay - 基础延迟时间（毫秒）
 * @returns CSS 样式对象
 */
export const getItemAnimationStyle = (index: number, baseDelay = 30) => ({
  animationDelay: `${index * baseDelay}ms`,
})

/**
 * 验证标题是否有效
 * @param title - 标题字符串
 * @returns 是否有效
 */
export const isValidTitle = (title: string): boolean => {
  return title.trim().length > 0
}

/**
 * 处理标题，去除首尾空格
 * @param title - 原始标题
 * @returns 处理后的标题
 */
export const sanitizeTitle = (title: string): string => {
  return title.trim()
}
