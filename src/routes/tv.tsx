import { useEffect, useState } from "react";
import DashboardProducaoUM from "@/components/dashboard/DashboardProducaoUM";
import { TelaFrota } from "@/components/painel/TelaFrota";
import { TelaParados } from "@/components/painel/TelaParados";
import { Estrada } from "@/components/painel/Estrada";
import { useGestao } from "@/lib/gestao";
import "@/components/painel/painel.css";

const INTERVALO = 15 * 1000;
const TELA_LARGURA = 1920;
const TELA_ALTURA = 1080;
function Aguardando({ erro }: { erro: boolean }) {
  return <div className="flex min-h-[60vh] items-center justify-center"><div className="rounded-lg border border-border bg-card px-10 py-8 text-center shadow-sm"><p className="text-xl font-extrabold uppercase text-mine">Gestão à Vista</p><p className={`mt-2 text-sm ${erro ? "text-alert" : "text-muted-foreground"}`}>{erro ? "Sem conexão com a API da mina. Tentando de novo..." : "Carregando dados do MineOperate..."}</p></div></div>;
}
export default function Tv() {
  const [i, setI] = useState(0);
  const [anterior, setAnterior] = useState<number | null>(null);
  const [viewport, setViewport] = useState({ largura: window.innerWidth, altura: window.innerHeight });
  const { data, isError, dataUpdatedAt } = useGestao();
  const total = 3;
  useEffect(() => {
    const t = setTimeout(() => { setAnterior(i); setI((v) => (v + 1) % total); }, INTERVALO);
    const f = anterior !== null ? setTimeout(() => setAnterior(null), 1000) : undefined;
    return () => { clearTimeout(t); if (f) clearTimeout(f); };
  }, [i]);
  useEffect(() => {
    const ajustar = () => setViewport({ largura: window.innerWidth, altura: window.innerHeight });
    window.addEventListener("resize", ajustar);
    return () => window.removeEventListener("resize", ajustar);
  }, []);
  useEffect(() => {
    const oldTitle = document.title;
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const oldDescription = description?.content;
    document.title = "TV · Operação e Manutenção";
    if (description) description.content = "Painel de TV: dashboard operacional, manutenção e equipamentos parados, em rodízio.";
    return () => { document.title = oldTitle; if (description && oldDescription !== undefined) description.content = oldDescription; };
  }, []);
  const hora = dataUpdatedAt ? new Date(dataUpdatedAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : null;
  const escala = Math.min(viewport.largura / TELA_LARGURA, viewport.altura / TELA_ALTURA);
  return <div className="tv-shell bg-background text-foreground" data-tv-screen={i}>
    <div className="fixed inset-x-0 top-0 z-50 h-1 bg-transparent"><div key={i} className="animate-progress h-1 bg-gold" style={{ animationDuration: `${INTERVALO}ms` }} /></div>
    <div className="tv-viewport">
      <div className="tv-stage" style={{ transform: `scale(${escala})` }}>
        {[anterior, i].map((n, idx) => n === null ? null : <div key={n} className={`tv-screen tv-layer ${idx === 1 && anterior !== null ? "animate-screen-in" : ""}`} style={{ zIndex: idx }}>
          {n === 0 && <DashboardProducaoUM />}
          {n === 1 && <div className="painel-claro">{data ? <TelaFrota dados={data} /> : <Aguardando erro={isError} />}<div className="mt-4"><Estrada /></div></div>}
          {n === 2 && <div className="painel-claro">{data ? <TelaParados dados={data} /> : <Aguardando erro={isError} />}<div className="mt-4"><Estrada /></div></div>}
        </div>)}
      </div>
    </div>
    {(isError || data?.desatualizado) && data && <div role="status" className="fixed bottom-2 right-3 z-50 rounded-md bg-alert px-3 py-1 text-xs font-bold text-primary-foreground shadow">API indisponível · mostrando dados de {hora ?? data.cabecalho.atualizadoHora}</div>}
  </div>;
}
