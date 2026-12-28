type BackButtonProps = {
  onBack: () => void
}

export function BackButton({ onBack }: BackButtonProps) {
  return (
    <button
      type="button"
      className="back-btn"
      aria-label="Volver a la pantalla anterior"
      onPointerDown={(event) => {
        event.stopPropagation()
        onBack()
      }}
    >
      ◀
    </button>
  )
}
