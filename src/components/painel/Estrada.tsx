import truckImg from "@/assets/truck.png";
export function Estrada() {
  return <div aria-label="Caminhões em movimento" className="tv-road relative h-16 overflow-hidden rounded-md border border-border bg-card">
    <div className="tv-road-line absolute inset-x-0 top-1/2 border-t-2 border-dashed border-ok/40" />
    {["tv-truck-slow", "tv-truck-fast", "tv-truck-medium"].map((speed) => <div key={speed} className={`absolute left-0 top-1 ${speed}`}><img src={truckImg} alt="Caminhão" className="tv-equipment-glow animate-bounce-slow h-14 w-20 object-contain" /></div>)}
  </div>;
}
