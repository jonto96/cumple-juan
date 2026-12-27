import type { CSSProperties } from 'react'

type ActionChipProps = {
  label: string
  done?: boolean
  next?: boolean
  blocked?: boolean
  disabled?: boolean
  style?: CSSProperties
  className?: string
  onPress: () => void
}

export function ActionChip({
  label,
  done = false,
  next = false,
  blocked = false,
  disabled = false,
  style,
  className,
  onPress,
}: ActionChipProps) {
  return (
    <button
      type="button"
      className={`action-chip${className ? ` ${className}` : ''}${done ? ' done' : ''}${next ? ' next' : ''}${blocked ? ' blocked' : ''}`}
      style={style}
      disabled={disabled}
      aria-pressed={done}
      onPointerDown={(event) => {
        event.stopPropagation()
        if (disabled) return
        onPress()
      }}
    >
      <span className="action-chip-mark" aria-hidden="true">
        {done ? '✓' : next ? '▸' : '·'}
      </span>
      {label}
    </button>
  )
}
