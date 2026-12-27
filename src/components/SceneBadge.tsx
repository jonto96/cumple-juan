type SceneBadgeProps = {
  label: string
  detail?: string
}

export function SceneBadge({ label, detail }: SceneBadgeProps) {
  return (
    <div className="scene-badge">
      <span className="scene-badge-label">{label}</span>
      {detail ? <span className="scene-badge-detail">{detail}</span> : null}
    </div>
  )
}
