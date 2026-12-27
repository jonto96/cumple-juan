type MuteButtonProps = {
  muted: boolean
  onToggle: () => void
}

export function MuteButton({ muted, onToggle }: MuteButtonProps) {
  return (
    <button
      type="button"
      className="mute-btn"
      aria-label={muted ? 'Activar sonido' : 'Silenciar'}
      aria-pressed={muted}
      onPointerDown={(event) => {
        event.stopPropagation()
        onToggle()
      }}
    >
      {muted ? '×' : '♪'}
    </button>
  )
}
