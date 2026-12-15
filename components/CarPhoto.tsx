"use client";

import { useState } from "react";
import type { Car } from "@/lib/cars";
import { useCarPhoto } from "@/lib/photos";
import CarArt from "./CarArt";

// Muestra la foto real del auto. Si no hay internet, muestra un dibujo.
export default function CarPhoto({ car, className = "" }: { car: Car; className?: string }) {
  const url = useCarPhoto(car);
  const [failed, setFailed] = useState(false);

  return (
    <div className={`photo ${className}`}>
      {url && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={car.name} loading="lazy" onError={() => setFailed(true)} />
      ) : url === undefined ? (
        <div className="photo-load">Cargando foto...</div>
      ) : (
        <CarArt body={car.body} color={car.color} />
      )}
    </div>
  );
}
