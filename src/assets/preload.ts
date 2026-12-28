const cache = new Map<string, HTMLImageElement>()

export function preloadImage(src: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null)
  const hit = cache.get(src)
  if (hit?.complete && hit.naturalWidth > 0) return Promise.resolve(hit)

  const image = hit ?? new Image()
  if (!hit) {
    image.decoding = 'async'
    cache.set(src, image)
  }
  if (!image.src) image.src = src

  return image
    .decode()
    .then(() => image)
    .catch(() => image)
}

/** Precarga solo la primera foto del primer viaje al entrar en el descenso. */
export function preloadDescentAlbum() {
  void preloadImage(`${import.meta.env.BASE_URL}photos/0-nieve/01.webp`)
}

export function getCachedImage(src: string): HTMLImageElement | undefined {
  return cache.get(src)
}
