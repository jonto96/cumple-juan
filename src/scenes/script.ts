export type Speaker = 'JON' | 'JUAN'

export type DialogueLine = {
  speaker?: Speaker
  text: string
}

export const INTRO_LINES: DialogueLine[] = [
  { text: '29 de diciembre de 2026...' },
  {
    speaker: 'JON',
    text: '¡Alerta de cumpleaños! Hoy cumples 29 años: oficialmente el último año de los veinte.',
  },
  {
    speaker: 'JON',
    text: 'Hay que exprimirlo bien antes de que se te empiecen a atrofiar los huesos y vivir muchas más aventuras juntos.',
  },
  {
    speaker: 'JON',
    text: 'Este año tus regalos no vienen envueltos: tendrás que superar una pequeña aventura para descubrirlos.',
  },
]

export const CANDLE_LINES: DialogueLine[] = [
  { speaker: 'JON', text: 'Misión 1: sopla las velas. Toca cada llama para apagarlas todas.' },
  {
    speaker: 'JON',
    text: 'Cuando estén todas apagadas a la vez, pedimos deseo... o al menos el primer regalo.',
  },
]

export const CANDLE_TAUNTS: DialogueLine[] = [
  {
    speaker: 'JON',
    text: '¡Eh! Estas velas tienen truco... ¡más rápido si no quieres quedarte sin regalo!',
  },
  {
    speaker: 'JON',
    text: '¡Se han vuelto a encender! Venga, Juan, que no es tan difícil... o sí.',
  },
  {
    speaker: 'JON',
    text: 'Truco de magia barata. Sopla más rápido, que el chocolate se enfría.',
  },
]

export const CANDLE_JUAN_REACTION: DialogueLine = {
  speaker: 'JUAN',
  text: '¿En serio? ¡Si las acabo de soplar!',
}

export const CANDLE_WIN_LINE: DialogueLine = {
  speaker: 'JON',
  text: 'Deseo concedido. El primer regalo ya está en camino...',
}

export const GOURETTE_INTRO: DialogueLine = {
  speaker: 'JON',
  text: 'Has llegado. Mira el mapa: el primer regalo ya está marcado.',
}

export const GOURETTE_JUAN_REACTION: DialogueLine = {
  speaker: 'JUAN',
  text: '¿Club Belambra Lou Sarri? ¿A pie de pistas? Vale, me has pillado.',
}

export const GOURETTE_CLOSE: DialogueLine = {
  speaker: 'JON',
  text: 'Abrígate bien, que el viaje acaba de empezar...',
}

export const GOURETTE_GIFT = {
  badge: '★ REGALO DESBLOQUEADO',
  title: 'ALOJAMIENTO EN GOURETTE · CLUB BELAMBRA LOU SARRI',
  detail: '4 noches a pie de pistas · Del 15 al 19 de enero',
} as const
