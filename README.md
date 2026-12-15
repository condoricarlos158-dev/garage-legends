# Garage Legends

Juego de autos de colección hecho con **Next.js + TypeScript**.

## Cómo se juega
1. Empiezas con 🪙 300 y 3 autos comunes.
2. En **Tienda** abres sobres (🪙 100) y te salen 3 autos al azar: Común, Raro, Épico o Legendario.
3. En **Garaje** ves tu colección (30 autos) y vendes los repetidos.
4. En **Duelo** eliges 3 autos y compites 3 rondas contra el rival. En cada ronda eliges una estadística
   (velocidad, potencia o manejo) y gana el número más alto. Ganar da 🪙 60.
5. Tu progreso se guarda solo en el navegador (localStorage).

## Correr en tu PC
    npm install
    npm run dev        (abre http://localhost:3000)

## Estructura
- `lib/cars.ts`   tipos (TypeScript), rarezas y los 30 autos
- `lib/save.ts`   guardar y cargar la partida
- `components/`   Game, Garage, Shop, Duel, CarCard, CarArt (los autos se dibujan con SVG)
- `app/`          layout y página principal

## Cloudflare Tunnel (mostrar la página desde tu PC)
    npm run build
    npm start                                              (deja esta terminal abierta)
    cloudflared tunnel --url http://localhost:3000         (en otra terminal)
Cloudflare muestra un link `https://....trycloudflare.com`. Ese es el link público.
