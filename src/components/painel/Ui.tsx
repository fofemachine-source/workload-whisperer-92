import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { AnimNum } from "@/components/dashboard/UMLight";

export function AnimatedNumber({ value, decimals = 0, suffix = "", pulse = false }: { value: number | null; decimals?: number; suffix?: string; pulse?: boolean }) {
  if (value === null) return <>—</>;
  return <motion.span className={`inline-block tabular-nums ${pulse ? "tv-number-pop" : ""}`} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .35, ease: "easeOut" }}><AnimNum value={value} decimals={decimals} suffix={suffix} /></motion.span>;
}

export function Card({ title, right, className = "", children }: { title?: string; right?: ReactNode; className?: string; children: ReactNode }) {
  return <section className={`min-w-0 rounded-lg border border-border bg-card p-4 shadow-sm ${className}`}>
    {(title || right) && <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h2 className="font-extrabold text-mine">{title}</h2>{right}</div>}{children}
  </section>;
}
export function Pill({ t, children }: { t?: "alert" | "ok" | "warn"; children: ReactNode }) {
  const color = t === "alert" ? "border-alert/40 bg-alert/10 text-alert" : t === "ok" ? "border-ok/40 bg-ok/10 text-ok" : t === "warn" ? "border-warn/40 bg-warn/10 text-warn" : "border-border bg-muted text-foreground";
  return <span className={`rounded-md border px-3 py-1.5 text-sm font-semibold ${color}`}>{children}</span>;
}
export function Bar({ label, value, max, color, right }: { label: string; value: number; max: number; color: string; right?: ReactNode }) {
  return <div className="my-2 min-w-0"><div className="mb-1 flex justify-between gap-2 text-sm"><span>{label}</span><b>{right ?? <AnimatedNumber value={value} />}</b></div><div className="h-2 overflow-hidden rounded-sm bg-muted"><motion.div className={`tv-bar-fill h-full ${color}`} initial={{ width: 0 }} animate={{ width: `${Math.max(0, Math.min(100, value / Math.max(1, max) * 100))}%` }} transition={{ duration: .8, ease: "easeOut" }} /></div></div>;
}
