# Garage Legends

Juego de carreras de autos de colección hecho con **Next.js + TypeScript**.

## Cómo se juega
1. Empiezas con 🪙 200 y un Volkswagen Beetle.
2. En **Carrera** eliges tu auto y la dificultad. Cuando salga ¡YA!, toca ESPACIO (o el botón ACELERAR) lo más
   rápido que puedas. Tienes 1 NITRO (tecla N). Si tocas antes del ¡YA!, tu auto se atasca.
3. Ganar da monedas. Con ellas compras autos más rápidos en el **Garaje** (16 autos famosos).
4. Tu progreso se guarda en el navegador (localStorage).

## Las fotos
No están en el proyecto. Cada auto le pide su foto a Wikipedia por internet (`lib/photos.ts`).
Si no hay internet, se muestra un dibujo del auto.

## Correr en tu PC
    npm install
    npm run dev        (abre http://localhost:3000)

## Estructura
- `lib/cars.ts`    tipos (TypeScript), rarezas, dificultades y los 16 autos
- `lib/photos.ts`  pide la foto real de cada auto a Wikipedia
- `lib/save.ts`    guardar y cargar la partida
- `components/`    Game, Race (la carrera), Garage, CarCard, CarPhoto, CarArt
- `app/`           layout y página principal

## Cloudflare Tunnel
    npm run build
    npm start                                              (deja esta terminal abierta)
    cloudflared tunnel --url http://localhost:3000         (en otra terminal)
