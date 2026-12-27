# Misión 29 · Cumpleaños de Juan

Web app interactiva de cumpleaños para Juan (29 de diciembre de 2026). Estética GBA / Pokémon Rubí-Zafiro, pensada para iPhone en vertical.

## Acto 1 (este bloque)

1. Intro oscura con diálogo letra a letra
2. Minijuego: soplar las velas (con truco)
3. Revelación: viaje a Gourette, 15–19 de enero

Los actos siguientes (coche, hotel, desayuno, forfait, tienda, pista y álbum) se enganchan en la máquina de escenas.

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
