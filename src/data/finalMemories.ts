/**
 * Cierre de la aventura: dedicatoria y álbum.
 *
 * Fotos reales:
 * 1. Copia los archivos a `public/photos/` (jpg, png o webp).
 * 2. Cambia `imageUrl` de cada recuerdo a
 *    `${import.meta.env.BASE_URL}photos/tu-archivo.webp`.
 *    En GitHub Pages eso resuelve a `/cumple-juan/photos/tu-archivo.webp`.
 *
 * Audios:
 * - La radio del coche usa chiptune por defecto.
 * - Para MP3 reales, copia los archivos en `public/audio/` y descomenta
 *   `audioUrl` en `src/audio/radioTracks.ts`.
 */

export type MemoryPhoto = {
  imageUrl: string
  caption: string
  date: string
  alt: string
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

export const FINAL_MEMORIES: MemoryPhoto[] = [
  {
    imageUrl: photo('recuerdo-1.webp'),
    caption: 'El día que empezó todo esto: velas, deseo y un 29 que había que celebrar bien.',
    date: '29 dic 2026',
    alt: 'Tarta de cumpleaños pixel-art',
  },
  {
    imageUrl: photo('recuerdo-2.webp'),
    caption: 'Carretera, radio y montañas. Madrid se queda atrás y Gourette ya se ve cerca.',
    date: '15 ene 2027',
    alt: 'Coche hacia las montañas pixel-art',
  },
  {
    imageUrl: photo('recuerdo-3.webp'),
    caption: 'Pène Blanque, nieve hasta el hotel y la promesa de volver a subir juntos.',
    date: '16 ene 2027',
    alt: 'Esquiador entre pinos pixel-art',
  },
]

export const TRIP_SUMMARY = [
  'Alojamiento 4 noches · 15–19 ene',
  'Media pensión',
  'Forfait 3 días',
  'Material 3 días',
  'Clases particulares 1h 30/día',
] as const
