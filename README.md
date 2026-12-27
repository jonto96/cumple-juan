# Misión 29 · Cumpleaños de Juan

Web app interactiva de cumpleaños para Juan (29 de diciembre de 2026). Estética GBA / Pokémon Rubí-Zafiro, pensada para iPhone en vertical.

## Acto 1

1. Intro oscura con diálogo letra a letra
2. Minijuego: soplar las velas (con truco)
3. Revelación: viaje a Gourette, 15–19 de enero

## Acto 2

4. Viaje en coche: radio retro y ruta Madrid → Gourette
5. Llegada al Club Belambra Lou Sarri (noche, descanso y mañana)
6. Minijuego: buffet del desayuno → media pensión
7. Minijuego: máquina de forfaits → forfait 3 días

El Capítulo 3 (alquiler, descenso y sorpresa final) se engancha al terminar el Acto 2.

### Radio del coche

Por defecto suenan 3 melodías chiptune. Para usar MP3 reales, copia los archivos en `public/audio/` y descomenta `audioUrl` en `src/audio/radioTracks.ts`.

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
