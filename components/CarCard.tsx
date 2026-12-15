import { RARITY, STATS, type Car } from "@/lib/cars";
import CarPhoto from "./CarPhoto";

interface Props {
  car: Car;
  small?: boolean;
  selected?: boolean;
  onClick?: () => void;
}

export default function CarCard({ car, small, selected, onClick }: Props) {
  const r = RARITY[car.rarity];
  return (
    <div
      className={`card ${small ? "card-sm" : ""} ${selected ? "card-selected" : ""} ${onClick ? "card-click" : ""}`}
      style={{ borderColor: r.color, boxShadow: `0 0 24px -10px ${r.color}` }}
      onClick={onClick}
    >
      <div className="card-top">
        <span className="rarity" style={{ background: r.color }}>{r.label}</span>
      </div>
      <CarPhoto car={car} />
      <h3>{car.name}</h3>
      <small className="muted">Modelo {car.year}</small>
      <div className="stats">
        {STATS.map((s) => (
          <div key={s.key} className="stat">
            <span>{s.icon} {s.label}</span>
            <b>{car[s.key]}</b>
          </div>
        ))}
      </div>
    </div>
  );
}
