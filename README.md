# Misión 29 · Cumpleaños de Juan

Web app interactiva de cumpleaños para Juan (29 de diciembre de 2026). Estética GBA / Pokémon Rubí-Zafiro, pensada para iPhone en vertical.

## Acto 1

1. Intro oscura con diálogo letra a letra
2. Minijuego: soplar las velas (con truco)
3. Revelación: viaje a Gourette, 15–19 de enero

## Acto 2

4. Viaje en coche: radio retro y ruta Madrid → Gourette
5. Llegada al Club Belambra Lou Sarri (noche, descanso y mañana)
6. Minijuego: buffet del desayuno en orden (croissants → tostadas → zumos → frutita → café) → media pensión
7. Minijuego: máquina de forfaits → forfait 3 días

## Acto 3

8. Minijuego: tienda de alquiler Lou Sarri → material completo 3 días
9. Minijuego: descenso desde Pène Blanque (si chocas, repites la bajada) → clases particulares
10. Cierre en 3 pantallas: 5 álbumes de viajes, carta de cumpleaños, y resumen del plan con regalos, enlaces y atajos

### Radio del coche

Por defecto suenan 3 melodías chiptune. Para usar MP3 reales, copia los archivos en `public/audio/` y descomenta `audioUrl` en `src/audio/radioTracks.ts`.

### Cierre final

Los 5 álbumes (`Viaje 1` a `Viaje 5`), la carta y el resumen del plan están en `src/data/finalMemories.ts`. Para usar fotos reales, cópialas en `public/photos/` y apunta cada `imageUrl` a `${import.meta.env.BASE_URL}photos/tu-archivo.webp`.

## Desarrollo

```bash
npm install
npm run dev
```

La app se sirve en `http://localhost:5173/cumple-juan/`.

```bash
npm run build
npm run preview
```

## GitHub Pages

El workflow `.github/workflows/deploy.yml` publica `dist` al hacer push a `main`.

En el repositorio: **Settings → Pages → Source: GitHub Actions**.

URL prevista: `https://jonto96.github.io/cumple-juan/`
