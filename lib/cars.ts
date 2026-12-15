// Datos del juego: tipos, rarezas y los 16 autos de colección

export type Rarity = "comun" | "raro" | "epico" | "legendario";
export type Body = "sport" | "muscle" | "classic";

export interface Car {
  id: number;
  name: string;
  year: number;
  rarity: Rarity;
  price: number;
  wiki: string[]; // artículo(s) de Wikipedia de donde se toma la foto real
  body: Body; // solo para el dibujo de respaldo
  color: string;
  velocidad: number;
  potencia: number;
  manejo: number;
}

export const STATS = [
  { key: "velocidad", label: "Velocidad", icon: "⚡" },
  { key: "potencia", label: "Aceleración", icon: "🔥" },
  { key: "manejo", label: "Manejo", icon: "🎯" },
] as const;

interface RarityInfo {
  label: string;
  color: string;
  price: number;
  min: number;
  max: number;
}

export const RARITY: Record<Rarity, RarityInfo> = {
  comun: { label: "Común", color: "#9ca3af", price: 150, min: 40, max: 58 },
  raro: { label: "Raro", color: "#38bdf8", price: 400, min: 56, max: 72 },
  epico: { label: "Épico", color: "#c084fc", price: 900, min: 70, max: 86 },
  legendario: { label: "Legendario", color: "#fbbf24", price: 2000, min: 85, max: 99 },
};

export const RARITY_ORDER: Rarity[] = ["comun", "raro", "epico", "legendario"];

// Estadística "casi aleatoria" pero siempre igual para el mismo auto
function stat(id: number, k: number, r: Rarity): number {
  const { min, max } = RARITY[r];
  return min + ((id * 37 + k * 53 + 11) % (max - min + 1));
}

// [nombre, año, rareza, artículos de Wikipedia, carrocería, color de respaldo]
const RAW: [string, number, Rarity, string[], Body, string][] = [
  ["Volkswagen Beetle", 1963, "comun", ["Volkswagen Beetle"], "classic", "#84cc16"],
  ["Mini Cooper", 1964, "comun", ["Mini"], "classic", "#ef4444"],
  ["Fiat 500", 1965, "comun", ["Fiat 500 (1957)", "Fiat Nuova 500"], "classic", "#38bdf8"],
  ["Citroën 2CV", 1960, "comun", ["Citroën 2CV"], "classic", "#facc15"],
  ["Ford Mustang", 1967, "raro", ["Ford Mustang (first generation)"], "muscle", "#dc2626"],
  ["Chevrolet Camaro", 1969, "raro", ["Chevrolet Camaro (first generation)"], "muscle", "#f97316"],
  ["Datsun 240Z", 1972, "raro", ["Nissan S30", "Datsun 240Z"], "sport", "#14b8a6"],
  ["Porsche 911", 1975, "raro", ["Porsche 911 (930)", "Porsche 911"], "sport", "#6366f1"],
  ["Dodge Charger", 1968, "epico", ["Dodge Charger (B-body)", "Dodge Charger"], "muscle", "#171717"],
  ["Chevrolet Corvette", 1963, "epico", ["Chevrolet Corvette (C2)"], "sport", "#e5e7eb"],
  ["Jaguar E-Type", 1961, "epico", ["Jaguar E-Type"], "classic", "#16a34a"],
  ["Shelby Cobra", 1965, "epico", ["AC Cobra"], "sport", "#2563eb"],
  ["Ferrari 250 GTO", 1962, "legendario", ["Ferrari 250 GTO"], "classic", "#e11d48"],
  ["Lamborghini Miura", 1966, "legendario", ["Lamborghini Miura"], "sport", "#f59e0b"],
  ["McLaren F1", 1993, "legendario", ["McLaren F1"], "sport", "#f97316"],
  ["Ferrari F40", 1987, "legendario", ["Ferrari F40"], "sport", "#dc2626"],
];

export const CARS: Car[] = RAW.map(([name, year, rarity, wiki, body, color], id) => ({
  id,
  name,
  year,
  rarity,
  price: RARITY[rarity].price,
  wiki,
  body,
  color,
  velocidad: stat(id, 1, rarity),
  potencia: stat(id, 2, rarity),
  manejo: stat(id, 3, rarity),
}));

export const START_COINS = 200;
export const START_CAR = 0;

export type Difficulty = "facil" | "medio" | "dificil";

export const DIFFICULTY: Record<Difficulty, { label: string; factor: number; reward: number; rarities: Rarity[] }> = {
  facil: { label: "Fácil", factor: 0.85, reward: 40, rarities: ["comun"] },
  medio: { label: "Medio", factor: 0.97, reward: 90, rarities: ["raro", "epico"] },
  dificil: { label: "Difícil", factor: 1.03, reward: 160, rarities: ["epico", "legendario"] },
};
export const LOSE_REWARD = 10;

// Auto rival al azar según la dificultad
export function rivalFor(d: Difficulty): Car {
  const pool = CARS.filter((c) => DIFFICULTY[d].rarities.includes(c.rarity));
  return pool[Math.floor(Math.random() * pool.length)];
}
