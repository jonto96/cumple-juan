const loaded = new Set<string>()

export function preloadImage(src: string) {
  if (!src || loaded.has(src)) return
  loaded.add(src)
  const image = new Image()
  image.decoding = 'async'
  image.src = src
}

/** Precarga solo la primera foto del primer viaje al entrar en el descenso. */
export function preloadDescentAlbum() {
  preloadImage(`${import.meta.env.BASE_URL}photos/0-nieve/01.webp`)
}
