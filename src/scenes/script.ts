export type Speaker = 'JON' | 'JUAN'

export type DialogueLine = {
  speaker?: Speaker
  text: string
}

export const INTRO_LINES: DialogueLine[] = [
  { text: '29 de diciembre de 2026...' },
  {
    speaker: 'JON',
    text: '¡Es tu cumpleaños! Hoy cumples 29 años: oficialmente el último año de los veinte.',
  },
  {
    speaker: 'JON',
    text: 'Hay que exprimirlo bien antes de que se te empiecen a atrofiar los huesos y vivir muchas más aventuras juntos.',
  },
  {
    speaker: 'JON',
    text: 'Este año tus regalos no solo vienen envueltos, también tendrás que superar una pequeña aventura para descubrirlos.',
  },
]

export const CANDLE_LINES: DialogueLine[] = [
  { speaker: 'JON', text: 'Primera prueba: sopla las velas. Toca cada llama para apagarlas todas.' },
  {
    speaker: 'JON',
    text: 'Cuando estén todas apagadas a la vez, pide un deseo... quién sabe si se te concederá...',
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
  text: 'Mira el mapa: el primer regalo ya está marcado.',
}

export const GOURETTE_JUAN_REACTION: DialogueLine = {
  speaker: 'JUAN',
  text: '¿Nos vamos a esquiar? ¿A pie de pistas? ¡Pero si eso es muy caro!',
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

export const CAR_LINES: DialogueLine[] = [
  {
    speaker: 'JON',
    text: 'Salimos desde **Calle Goiri 1, Madrid**, en el **coche de mi padre**. El viernes sobre las **14:30**.',
  },
  {
    speaker: 'JON',
    text: 'Son **5h 33 min** hasta Gourette. Cinturón, nieve y paciencia.',
  },
  {
    speaker: 'JUAN',
    text: '¿Cinco horas y media? Pon algo en la radio, a ver que suena.',
  },
]

export const HOTEL_NIGHT_LINE: DialogueLine = {
  speaker: 'JON',
  text: '¡Llegamos por fin! De noche y nevando... bienvenido al **Club Belambra Lou Sarri**, a pie de pistas.',
}

export const HOTEL_REST_LINE: DialogueLine = {
  text: 'Descansando tras mucha carretera...',
}

export const HOTEL_DAY_LINE: DialogueLine = {
  speaker: 'JON',
  text: '¡Buenos días! Primer día en Gourette. Antes de calzarnos los esquís, hay que cargar pilas...',
}

export const BREAKFAST_INTRO: DialogueLine = {
  speaker: 'JON',
  text: '¡A desayunar! Llena la bandeja **en orden**: croissants, tostadas, zumos, frutita y café.',
}

export const BREAKFAST_HINTS = {
  croissants: '¡Primero a por los croissants!',
  tostadas: '¡Ahora unas tostadas!',
  zumos: '¡Ahora el zumo de naranja!',
  frutita: '¡No te olvides de la frutita!',
  cafe: '¡Y para terminar, el café!',
} as const

export const BREAKFAST_REACTIONS = {
  croissants: {
    speaker: 'JUAN',
    text: 'Empiezo fuerte. El desayuno también es un deporte de invierno.',
  },
  tostadas: {
    speaker: 'JON',
    text: 'Tostada con jamón. ¿Los franceses también tienen de esto?.',
  },
  zumos: {
    speaker: 'JUAN',
    text: 'Zumo de naranja. Vitamina C contra el frío de fuera.',
  },
  frutita: {
    speaker: 'JON',
    text: 'Una mandarina para el camino. El buffet también pide fruta.',
  },
  cafe: {
    speaker: 'JON',
    text: 'Café. Ahora sí: pilas cargadas y bandeja completa.',
  },
} as const satisfies Record<string, DialogueLine>

export const BREAKFAST_GIFT = {
  badge: '★ REGALO DESBLOQUEADO',
  title: 'MEDIA PENSIÓN INCLUIDA',
  detail: '4 Desayunos y 4 cenas durante la estancia en el Club Belambra Lou Sarri',
} as const

export const FORFAIT_INTRO: DialogueLine = {
  speaker: 'JON',
  text: '¡Tengo un código de descuento! Acércate a la máquina expendedora para sacar nuestros forfaits.',
}

export const FORFAIT_HINT: DialogueLine = {
  speaker: 'JON',
  text: 'El código de descuento es nuestra fecha especial (DDMMAAAA).',
}

export const FORFAIT_ERROR_HINT: DialogueLine = {
  speaker: 'JON',
  text: '¡Casi! Pista: es nuestra fecha especial en formato DDMMAAAA.',
}

export const FORFAIT_ERROR_REVEAL: DialogueLine = {
  speaker: 'JON',
  text: '¡Casi! Nuestro aniversario: 4 de abril de 2020 → 04042020',
}

/** @deprecated use FORFAIT_ERROR_HINT / FORFAIT_ERROR_REVEAL */
export const FORFAIT_ERROR = FORFAIT_ERROR_REVEAL

export const SLOPES_FORFAITS_LINES: DialogueLine[] = [
  {
    speaker: 'JUAN',
    text: '¡Mira qué buen día hace! ¡Vamos a esquiar!',
  },
  {
    speaker: 'JON',
    text: '¡Eh, espera! Habrá que sacar los forfaits, ¿no?',
  },
]

export const SLOPES_RENTAL_LINES: DialogueLine[] = [
  {
    speaker: 'JUAN',
    text: '¡Vamos a esquiar!',
  },
  {
    speaker: 'JON',
    text: '¡Eh! ¿A dónde vas a esquiar sin esquís? Entra en la tienda y selecciona todo el equipo que necesitas.',
  },
]

export const CHAIRLIFT_LINE: DialogueLine = {
  speaker: 'JON',
  text: 'Telesilla arriba... agarra bien los bastones, que esto tiembla un poco.',
}

export const HOTEL_CLOSING_LINES: DialogueLine[] = [
  {
    speaker: 'JON',
    text: 'Se acabó la aventura de hoy... ¿Quieres ver las fotitos que te he sacado?.',
  },
  {
    speaker: 'JUAN',
    text: '¡Sí!',
  },
  {
    speaker: 'JUAN',
    text: 'Pero... ¿y todas estas fotos?',
  },
]

export const FORFAIT_SUCCESS: DialogueLine = {
  speaker: 'JON',
  text: '¡Código válido! Imprimiendo los forfaits...',
}

export const FORFAIT_GIFT = {
  badge: '★ REGALO DESBLOQUEADO',
  title: 'FORFAIT 3 DÍAS EN GOURETTE',
  detail: '3 días completos de acceso a todas las pistas y remontes',
} as const

export const MAPS_ROUTE_URL =
  'https://www.google.com/maps/dir/Calle+Goiri+1,+Madrid/Club+Belambra+Lou+Sarri,+Gourette'

export const FORFAIT_CODES = ['04042020', '442020'] as const

export const RENTAL_INTRO: DialogueLine = {
  speaker: 'JON',
  text: 'Ya estamos en la tienda. Toca cada cosa del equipo que nos hace falta para esquiar.',
}

export const RENTAL_REACTIONS = {
  esquis: {
    speaker: 'JUAN',
    text: '¡Estos sí! Sin esquís no hay bajada que valga.',
  },
  botas: {
    speaker: 'JON',
    text: 'Botas bien atadas. Ahora sí parezco esquiador... más o menos.',
  },
  bastones: {
    speaker: 'JUAN',
    text: 'Bastones listos. Que no se te escape un bastón en el telesilla.',
  },
} as const satisfies Record<string, DialogueLine>

export const RENTAL_HELMET: DialogueLine = {
  speaker: 'JON',
  text: '¡Eh, casco no! Que ya te lo regalé ayer... ahora ya sabes para qué era 😉',
}

export const RENTAL_GIFT = {
  badge: '★ REGALO DESBLOQUEADO',
  title: 'MATERIAL DE ESQUÍ COMPLETO · 3 DÍAS',
  detail: 'Alquiler de esquís, botas y bastones durante los 3 días en Gourette (¡el casco ya lo traes de casa!)',
} as const

export const DESCENT_INTRO: DialogueLine = {
  speaker: 'JON',
  text: 'Ya estamos en la cumbre de Pène Blanque (2450 m). ¡A ver qué tal bajas hasta el hotel!',
}

export const DESCENT_JUAN: DialogueLine = {
  speaker: 'JUAN',
  text: 'Bueno... es que aun no se frenar bien...',
}

export const DESCENT_JON: DialogueLine = {
  speaker: 'JON',
  text: 'Mmm... por si acaso, creo que nos vendrán bien unas clasecitas.',
}

export const DESCENT_GIFT = {
  badge: '★ REGALO DESBLOQUEADO',
  title: 'CLASES PARTICULARES · 3 DÍAS',
  detail: '1h 30 al día de profesor particular para los dos durante los 3 días',
} as const
