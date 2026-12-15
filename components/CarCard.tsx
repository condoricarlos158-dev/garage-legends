import { RARITY, STATS, type Car, type Stat } from "@/lib/cars";
import CarArt from "./CarArt";

interface Props {
  car: Car;
  count?: number;
  isNew?: boolean;
  hideStats?: boolean; // en el duelo, las estadísticas del rival van ocultas
  onPickStat?: (s: Stat) => void;
  highlight?: Stat | null;
  small?: boolean;
  selected?: boolean;
  onClick?: () => void;
}

export default function CarCard({ car, count, isNew, hideStats, onPickStat, highlight, small, selected, onClick }: Props) {
  const r = RARITY[car.rarity];
  return (
    <div
      className={`card ${small ? "card-sm" : ""} ${selected ? "card-selected" : ""} ${onClick ? "card-click" : ""}`}
      style={{ borderColor: r.color, boxShadow: `0 0 24px -10px ${r.color}` }}
      onClick={onClick}
    >
      <div className="card-top">
        <span className="rarity" style={{ background: r.color }}>{r.label}</span>
        {isNew && <span className="new">¡NUEVO!</span>}
        {count && count > 1 && <span className="count">×{count}</span>}
      </div>
      <CarArt body={car.body} color={car.color} />
      <h3>{car.name}</h3>
      <small className="muted">Modelo {car.year}</small>
      <div className="stats">
        {STATS.map((s) => {
          const value = car[s.key];
          const content = (
            <>
              <span>{s.icon} {s.label}</span>
              <b>{hideStats ? "?" : value}</b>
            </>
          );
          return onPickStat ? (
            <button
              key={s.key}
              className={`stat stat-btn ${highlight === s.key ? "stat-on" : ""}`}
              onClick={() => onPickStat(s.key)}
            >
              {content}
            </button>
          ) : (
            <div key={s.key} className={`stat ${highlight === s.key ? "stat-on" : ""}`}>
              {content}
            </div>
          );
        })}
      </div>
    </div>
  );
}
