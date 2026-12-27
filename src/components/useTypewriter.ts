import { useEffect, useState } from 'react'
import { retroSynth } from '../audio/synth'
import { stripMarkup } from './richText'

export function useTypewriter(text: string, speed = 26) {
  const plain = stripMarkup(text)
  const [typed, setTyped] = useState({ text, count: 0 })
  const count = typed.text === text ? typed.count : 0
  const done = count >= plain.length

  if (typed.text !== text) {
    setTyped({ text, count: 0 })
  }

  useEffect(() => {
    if (done) return
    const id = window.setTimeout(() => {
      setTyped((current) => {
        if (current.text !== text) return { text, count: 1 }
        const next = Math.min(plain.length, current.count + 1)
        const char = plain[next - 1]
        if (char && char !== ' ') retroSynth.play('blip')
        return { text, count: next }
      })
    }, speed)
    return () => window.clearTimeout(id)
  }, [count, done, plain, speed, text])

  const complete = () => setTyped({ text, count: plain.length })

  let remaining = count
  let visible = ''
  for (const part of text.split(/(\*\*)/g)) {
    if (part === '**') {
      visible += part
      continue
    }
    if (remaining <= 0) break
    const take = part.slice(0, remaining)
    visible += take
    remaining -= take.length
  }
  if (visible.split('**').length % 2 === 0) visible += '**'

  return { visible, done, complete }
}
