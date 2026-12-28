import { useMemo, useState } from 'react'
import { DialogueBox } from '../components/DialogueBox'
import { PixelButton } from '../components/PixelButton'
import { Snowfall } from '../components/Snowfall'
import { Starfield } from '../components/Starfield'
import { INTRO_LINES } from './script'

type IntroSceneProps = {
  onStart: () => void
}

function shouldShowInstallPrompt(): boolean {
  const nav = navigator as Navigator & { standalone?: boolean }
  const ua = navigator.userAgent
  const isIos =
    /iPad|iPhone|iPod/.test(ua) ||
    (nav.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  if (!isIos) return false
  const isStandalone =
    Boolean(nav.standalone) || window.matchMedia('(display-mode: standalone)').matches
  return !isStandalone
}

export function IntroScene({ onStart }: IntroSceneProps) {
  const [line, setLine] = useState(0)
  const [showCta, setShowCta] = useState(false)
  const [screenTap, setScreenTap] = useState(0)
  const showInstallHint = useMemo(() => shouldShowInstallPrompt(), [])
  const [installDismissed, setInstallDismissed] = useState(false)
  const last = line >= INTRO_LINES.length - 1
  const current = INTRO_LINES[line]
  const showInstall = showInstallHint && !installDismissed

  const advance = () => {
    if (showCta || showInstall) return
    if (!last) {
      setLine((value) => value + 1)
      return
    }
    setShowCta(true)
  }

  return (
    <section className="scene scene-night" onPointerDown={() => setScreenTap((value) => value + 1)}>
      <Starfield />
      <Snowfall soft />
      <div className="scene-stage">
        <div className="intro-emblem">
          <div className="intro-badge">EDICIÓN ESPECIAL · CUMPLEAÑOS</div>
          <h1 className="intro-title">MISION 29</h1>
          <p className="intro-sub">29 · 12 · 2026</p>
        </div>
      </div>
      <DialogueBox
        speaker={current.speaker}
        text={current.text}
        onAdvance={advance}
        locked={showCta || showInstall}
        screenTap={screenTap}
      />
      {showCta ? <PixelButton onClick={onStart}>EMPEZAR AVENTURA ▶</PixelButton> : null}
      {showInstall ? (
        <div
          className="install-prompt"
          role="dialog"
          aria-label="Añadir a pantalla de inicio"
          onPointerDown={(event) => event.stopPropagation()}
        >
          <div className="install-prompt-card allow-scroll">
            <h2>Mejor a pantalla completa</h2>
            <ol>
              <li>
                Pulsa <strong>Compartir</strong> (el icono del cuadrado con flecha) en la barra
                inferior de Safari.
              </li>
              <li>
                Toca <strong>«Añadir a pantalla de inicio»</strong>.
              </li>
              <li>
                Abre <strong>«Misión 29»</strong> desde tu pantalla de inicio.
              </li>
            </ol>
            <PixelButton onClick={() => setInstallDismissed(true)}>Seguir en Safari</PixelButton>
          </div>
        </div>
      ) : null}
    </section>
  )
}
