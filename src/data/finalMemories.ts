/**
 * Cierre de la aventura: 5 álbumes de viajes, carta y resumen del plan.
 *
 * Fotos reales:
 * 1. Copia los archivos a `public/photos/` (jpg, png o webp).
 * 2. Cambia `imageUrl` de cada foto a
 *    `${import.meta.env.BASE_URL}photos/tu-archivo.webp`.
 *    En GitHub Pages eso resuelve a `/cumple-juan/photos/tu-archivo.webp`.
 * 3. Sustituye los placeholders de `TRAVEL_ALBUMS` (ahora usan
 *    `recuerdo-1.webp`, `recuerdo-2.webp` y `recuerdo-3.webp`).
 *
 * Audios:
 * - La radio del coche usa chiptune por defecto.
 * - Para MP3 reales, copia los archivos en `public/audio/` y descomenta
 *   `audioUrl` en `src/audio/radioTracks.ts`.
 */

export type AlbumPhoto = {
  imageUrl: string
  caption: string
  alt: string
}

export type TravelAlbum = {
  id: string
  title: string
  date: string
  location: string
  summary: string
  photos: AlbumPhoto[]
}

const photo = (file: string) => `${import.meta.env.BASE_URL}photos/${file}`

export const FINAL_DEDICATION = {
  kicker: 'PARA JUAN',
  title: 'Felices 29',
  paragraphs: [
    'Juan, estos 29 no se celebran cualquier día. Quería que Gourette fuera nuestro: nieve de verdad, pistas, cenas largas y esas risas que solo salen cuando estamos juntos.',
    'Espero que lo pasemos increíble del 15 al 19 de enero, y que esto sea solo el principio de muchos más viajes y aventuras. Gracias por estos años. Tengo muchísimas ganas de seguir viviéndolos contigo.',
  ],
  signoff: 'Jon',
} as const

export const TRAVEL_ALBUMS: TravelAlbum[] = [
  {
    id: 'viaje-1',
    title: 'Viaje 1',
    date: '2026',
    location: 'Por completar',
    summary: 'Primer viaje del año. Aquí irán las fotos reales cuando las copies en public/photos/.',
    photos: [
      {
        imageUrl: photo('recuerdo-1.webp'),
        caption: 'Placeholder · sustituye por una foto real del Viaje 1.',
        alt: 'Placeholder pixel-art del Viaje 1',
      },
      {
        imageUrl: photo('recuerdo-2.webp'),
        caption: 'Placeholder · añade más fotos del Viaje 1 en este álbum.',
        alt: 'Placeholder pixel-art de carretera y montañas',
      },
    ],
  },
  {
    id: 'viaje-2',
    title: 'Viaje 2',
    date: '2026',
    location: 'Por completar',
    summary: 'Segundo viaje del año. Cambia título, fecha, lugar y fotos cuando tengas el recuerdo real.',
    photos: [
      {
        imageUrl: photo('recuerdo-2.webp'),
        caption: 'Placeholder · sustituye por una foto real del Viaje 2.',
        alt: 'Placeholder pixel-art del Viaje 2',
      },
      {
        imageUrl: photo('recuerdo-3.webp'),
        caption: 'Placeholder · añade más fotos del Viaje 2 en este álbum.',
        alt: 'Placeholder pixel-art de nieve y pinos',
      },
    ],
  },
  {
    id: 'viaje-3',
    title: 'Viaje 3',
    date: '2026',
    location: 'Por completar',
    summary: 'Tercer viaje del año. El visor ya funciona con swipe y los botones ANT / SIG.',
    photos: [
      {
        imageUrl: photo('recuerdo-3.webp'),
        caption: 'Placeholder · sustituye por una foto real del Viaje 3.',
        alt: 'Placeholder pixel-art del Viaje 3',
      },
      {
        imageUrl: photo('recuerdo-1.webp'),
        caption: 'Placeholder · añade más fotos del Viaje 3 en este álbum.',
        alt: 'Placeholder pixel-art de tarta',
      },
    ],
  },
  {
    id: 'viaje-4',
    title: 'Viaje 4',
    date: '2026',
    location: 'Por completar',
    summary: 'Cuarto viaje del año. Deja aquí el resumen corto y las fotos que más os gusten.',
    photos: [
      {
        imageUrl: photo('recuerdo-1.webp'),
        caption: 'Placeholder · sustituye por una foto real del Viaje 4.',
        alt: 'Placeholder pixel-art del Viaje 4',
      },
      {
        imageUrl: photo('recuerdo-3.webp'),
        caption: 'Placeholder · añade más fotos del Viaje 4 en este álbum.',
        alt: 'Placeholder pixel-art de esquiador',
      },
    ],
  },
  {
    id: 'viaje-5',
    title: 'Viaje 5',
    date: '2026',
    location: 'Por completar',
    summary: 'Quinto viaje del año. Cuando copies las fotos reales, este álbum quedará listo.',
    photos: [
      {
        imageUrl: photo('recuerdo-2.webp'),
        caption: 'Placeholder · sustituye por una foto real del Viaje 5.',
        alt: 'Placeholder pixel-art del Viaje 5',
      },
      {
        imageUrl: photo('recuerdo-1.webp'),
        caption: 'Placeholder · añade más fotos del Viaje 5 en este álbum.',
        alt: 'Placeholder pixel-art final',
      },
    ],
  },
]

export const TRIP_PLAN = {
  kicker: 'EL PLAN',
  title: 'Gourette · 15–19 enero 2027',
  lines: [
    'Salida el viernes a las 14:30 desde Calle Goiri 1, Madrid',
    'Ruta de 5 h 33 min hasta el Club Belambra Lou Sarri',
    '4 noches, nieve y las pistas de Pène Blanque',
  ],
} as const

export const TRIP_SUMMARY = [
  'Alojamiento 4 noches · 15–19 ene',
  'Media pensión',
  'Forfait 3 días',
  'Material 3 días',
  'Clases particulares 1h 30/día',
] as const

export const HOTEL_URL = 'https://www.gourette.com/en/holiday-villages/belambra-club-lou-sarri/'
export const GOURETTE_URL = 'https://www.gourette.com/'
