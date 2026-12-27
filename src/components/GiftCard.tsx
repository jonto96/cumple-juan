type GiftCardProps = {
  badge?: string
  title: string
  detail: string
  onContinue?: () => void
}

export function GiftCard({
  badge = '★ REGALO DESBLOQUEADO',
  title,
  detail,
  onContinue,
}: GiftCardProps) {
  return (
    <div
      className="gift-card"
      role={onContinue ? 'button' : undefined}
      tabIndex={onContinue ? 0 : undefined}
      onPointerDown={(event) => {
        event.stopPropagation()
        onContinue?.()
      }}
      onKeyDown={(event) => {
        if (!onContinue) return
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onContinue()
        }
      }}
    >
      <p className="gift-badge">{badge}</p>
      <h2 className="gift-title">{title}</h2>
      <p className="gift-detail">{detail}</p>
    </div>
  )
}
