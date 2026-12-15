// Datos del juego: tipos, rarezas y los 30 autos de colección

export type Rarity = "comun" | "raro" | "epico" | "legendario";
export type Stat = "velocidad" | "potencia" | "manejo";
export type Body = "sport" | "muscle" | "classic";

export interface Car {
  id: number;
  name: string;
  year: number;
  rarity: Rarity;
  body: Body;
  color: string;
  velocidad: number;
  potencia: number;
  manejo: number;
}

export const STATS: { key: Stat; label: string; icon: string }[] = [
  { key: "velocidad", label: "Velocidad", icon: "⚡" },
  { key: "potencia", label: "Potencia", icon: "🔥" },
  { key: "manejo", label: "Manejo", icon: "🎯" },
];

interface RarityInfo {
  label: string;
  color: string;
  weight: number; // probabilidad al abrir un sobre
  sell: number; // monedas al vender un repetido
  min: number; // estadística mínima
  max: number; // estadística máxima
}

export const RARITY: Record<Rarity, RarityInfo> = {
  comun: { label: "Común", color: "#9ca3af", weight: 60, sell: 20, min: 40, max: 60 },
  raro: { label: "Raro", color: "#38bdf8", weight: 28, sell: 50, min: 58, max: 76 },
  epico: { label: "Épico", color: "#c084fc", weight: 10, sell: 120, min: 74, max: 90 },
  legendario: { label: "Legendario", color: "#fbbf24", weight: 2, sell: 300, min: 88, max: 99 },
};

export const RARITY_ORDER: Rarity[] = ["comun", "raro", "epico", "legendario"];

// Estadística "casi aleatoria" pero siempre igual para el mismo auto
function stat(id: number, k: number, r: Rarity): number {
  const { min, max } = RARITY[r];
  return min + ((id * 37 + k * 53 + 11) % (max - min + 1));
}

// [nombre, año, rareza, carrocería, color]
const RAW: [string, number, Rarity, Body, string][] = [
  ["Rayo 67", 1967, "comun", "muscle", "#ef4444"],
  ["Trueno GT", 1971, "comun", "muscle", "#f97316"],
  ["Pionero A1", 1954, "comun", "classic", "#84cc16"],
  ["Coupé Aurora", 1962, "comun", "classic", "#e11d48"],
  ["Brisa 500", 1958, "comun", "classic", "#38bdf8"],
  ["Ciclón S", 1975, "comun", "sport", "#facc15"],
  ["Duna Rally", 1983, "comun", "sport", "#fb923c"],
  ["Roble 62", 1962, "comun", "classic", "#16a34a"],
  ["Halcón 70", 1970, "comun", "muscle", "#64748b"],
  ["Mini Chispa", 1965, "comun", "classic", "#f472b6"],
  ["Vagabundo V8", 1969, "comun", "muscle", "#a16207"],
  ["Neblina 74", 1974, "comun", "sport", "#94a3b8"],
  ["Cometa RS", 1985, "raro", "sport", "#0ea5e9"],
  ["Bestia 69", 1969, "raro", "muscle", "#dc2626"],
  ["Elegante Real", 1957, "raro", "classic", "#a78bfa"],
  ["Tormenta X", 1988, "raro", "sport", "#14b8a6"],
  ["Vulcano GT", 1972, "raro", "muscle", "#ea580c"],
  ["Pantera 90", 1990, "raro", "sport", "#171717"],
  ["Gran Turismo Sol", 1964, "raro", "classic", "#f59e0b"],
  ["Dragón R", 1993, "raro", "sport", "#22c55e"],
  ["Búfalo 71", 1971, "raro", "muscle", "#7c2d12"],
  ["Fantasma 59", 1959, "epico", "classic", "#e5e7eb"],
  ["Relámpago Turbo", 1987, "epico", "sport", "#6366f1"],
  ["Coloso 70", 1970, "epico", "muscle", "#be123c"],
  ["Estrella Fugaz", 1995, "epico", "sport", "#06b6d4"],
  ["Emperador 36", 1936, "epico", "classic", "#78350f"],
  ["Titán Supremo", 1998, "epico", "muscle", "#4d7c0f"],
  ["Leyenda Dorada", 1955, "legendario", "classic", "#fbbf24"],
  ["Fénix Hiperauto", 2003, "legendario", "sport", "#f43f5e"],
  ["Rey del Asfalto", 1968, "legendario", "muscle", "#a21caf"],
];

export const CARS: Car[] = RAW.map(([name, year, rarity, body, color], id) => ({
  id,
  name,
  year,
  rarity,
  body,
  color,
  velocidad: stat(id, 1, rarity),
  potencia: stat(id, 2, rarity),
  manejo: stat(id, 3, rarity),
}));

export const carById = (id: number): Car => CARS[id];

// Elige una rareza al azar según su probabilidad
function pickRarity(weights: Record<Rarity, number>): Rarity {
  const total = RARITY_ORDER.reduce((s, r) => s + weights[r], 0);
  let n = Math.random() * total;
  for (const r of RARITY_ORDER) {
    n -= weights[r];
    if (n <= 0) return r;
  }
  return "comun";
}

export function randomCar(weights?: Record<Rarity, number>): Car {
  const w = weights ?? {
    comun: RARITY.comun.weight,
    raro: RARITY.raro.weight,
    epico: RARITY.epico.weight,
    legendario: RARITY.legendario.weight,
  };
  const rarity = pickRarity(w);
  const pool = CARS.filter((c) => c.rarity === rarity);
  return pool[Math.floor(Math.random() * pool.length)];
}

export const PACK_PRICE = 100;
export const PACK_SIZE = 3;
export const WIN_REWARD = 60;
export const LOSE_REWARD = 10;
