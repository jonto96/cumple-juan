import type { ReactNode } from 'react'

export function stripMarkup(text: string): string {
  return text.replaceAll('**', '')
}

export function renderRichText(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index}>{part.slice(2, -2)}</strong>
    }
    return <span key={index}>{part}</span>
  })
}
