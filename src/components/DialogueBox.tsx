import { useEffect } from 'react'
import type { Speaker } from '../scenes/script'
import { renderRichText } from './richText'
import { useTypewriter } from './useTypewriter'

type DialogueBoxProps = {
  speaker?: Speaker
  text: string
  onAdvance: () => void
  locked?: boolean
  screenTap?: number
}

export function DialogueBox({
  speaker,
  text,
  onAdvance,
  locked = false,
  screenTap = 0,
}: DialogueBoxProps) {
  const { visible, done, complete } = useTypewriter(text)

  const handleTap = () => {
    if (locked) return
    if (!done) {
      complete()
      return
    }
    onAdvance()
  }

  useEffect(() => {
    if (screenTap === 0) return
    handleTap()
    // Only react to new screen taps; typewriter state is read at tap time.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screenTap])

  return (
    <div
      className={`gba-box${speaker ? '' : ' no-speaker'}`}
      role="button"
      tabIndex={0}
      onPointerDown={(event) => {
        event.stopPropagation()
        handleTap()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          handleTap()
        }
      }}
    >
      {speaker ? <div className={`gba-name ${speaker.toLowerCase()}`}>{speaker}</div> : null}
      <p className="gba-text">{renderRichText(visible)}</p>
      {done && !locked ? <span className="gba-caret" aria-hidden="true" /> : null}
    </div>
  )
}
