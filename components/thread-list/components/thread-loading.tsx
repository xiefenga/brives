import { getSkeletonAnimationStyle } from '../helpers'

const ITEM_COUNT = 5

const items = Array.from({ length: ITEM_COUNT }, (_, i) => ({
  key: i,
  style: getSkeletonAnimationStyle(i),
}))

const ThreadLoading = () => {
  return (
    <div className="space-y-2 px-1">
      {items.map((item) => (
        <div key={item.key} className="bg-primary/10 h-9 animate-pulse rounded-lg" style={item.style} />
      ))}
    </div>
  )
}

export default ThreadLoading
