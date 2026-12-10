import { AnimatedNumber, Card, Pill, Bar } from "./Ui";
import { fmtDataBR, type Gestao, type Situacao } from "@/lib/gestao";
const corTipo: Record<Situacao, string> = { d: "bg-ok", c: "bg-alert", p: "bg-warn", v: "bg-prev", m: "bg-muted-foreground" };
const textoTipo: Record<Situacao, string> = { d: "text-ok", c: "text-alert", p: "text-warn", v: "text-foreground", m: "text-muted-foreground" };
export function TelaParados({ dados }: { dados: Gestao }) {
  const { parados, cabecalho: cab, frotas } = dados;
  const t = parados.tempoParado;
  const maxTempo = Math.max(1, t.mais7d, t.de3a7d, t.de1a3d, t.menos24h);
  const maxSit = Math.max(1, ...parados.porSituacao.map((s) => s.qtd));
  const porFrota = frotas.map((f) => ({ nome: f.nome, qtd: f.total - f.disponiveis }));
  const maxFrota = Math.max(1, ...porFrota.map((f) => f.qtd));
  return <div className="tv-parados space-y-4">
    <header className="flex flex-wrap items-start justify-between gap-4 rounded-lg border border-border bg-card px-6 py-4 shadow-sm">
      <div><h1 className="text-4xl font-extrabold uppercase text-mine">Gestão à Vista · Equipamentos parados</h1><p className="text-lg text-muted-foreground">Dia {fmtDataBR(dados.dataReferencia)} &nbsp;|&nbsp; Situação às {cab.atualizadoHora} &nbsp;|&nbsp; Fonte: MineOperate</p></div>
      <div className="flex flex-wrap gap-2"><Pill t={parados.total > 0 ? "alert" : "ok"}><AnimatedNumber value={parados.total} pulse /> parados</Pill><Pill t={cab.paradosMais7d > 0 ? "warn" : "ok"}><AnimatedNumber value={cab.paradosMais7d} pulse /> parados há +7 dias</Pill></div>
    </header>
    <div className="grid grid-cols-4 gap-4">
      <Card title="Por situação" className="border-t-4 border-t-mine">{parados.porSituacao.length === 0 ? <p className="py-6 text-center text-lg text-muted-foreground">Nenhum equipamento parado</p> : parados.porSituacao.map((s) => <Bar key={s.tipo} label={s.rotulo} value={s.qtd} max={maxSit} color={corTipo[s.tipo]} />)}</Card>
      <Card title="Parados por frota">{porFrota.map((f) => <Bar key={f.nome} label={f.nome} value={f.qtd} max={maxFrota} color={f.qtd > 0 ? "bg-alert" : "bg-ok"} />)}</Card>
      <Card title="Tempo parado"><Bar label="+7 dias" value={t.mais7d} max={maxTempo} color="bg-alert" /><Bar label="3 a 7 dias" value={t.de3a7d} max={maxTempo} color="bg-warn" /><Bar label="1 a 3 dias" value={t.de1a3d} max={maxTempo} color="bg-gold" /><Bar label="< 24 h" value={t.menos24h} max={maxTempo} color="bg-muted-foreground/60" /></Card>
      <Card title="Causas que se repetem"><p className="-mt-2 mb-3 text-base text-muted-foreground">mesmo motivo em 2+ equipamentos · 30 dias</p>{parados.causasRepetidas.length === 0 ? <p className="py-4 text-center text-lg text-muted-foreground">Nenhuma causa repetida</p> : parados.causasRepetidas.map((c) => <div key={c.motivo} className="mb-3"><p className="text-xl font-bold"><span className="mr-2 text-3xl text-alert">{c.qtd}</span>{c.motivo}</p><p className="text-base text-muted-foreground">{c.equipamentos.join(" · ")}</p></div>)}</Card>
    </div>
    <div className="grid grid-cols-[2.4fr_1fr] gap-4">
      <Card title="Os 10 parados há mais tempo">{parados.top10.length === 0 ? <p className="py-8 text-center text-lg text-muted-foreground">Nenhum equipamento parado agora</p> : <table className="w-full text-lg"><thead><tr className="border-b border-border text-left text-base font-bold text-mine"><th className="py-2">Equipamento</th><th>Situação</th><th className="text-right">Parado há</th><th className="pl-4">Motivo</th></tr></thead><tbody>{parados.top10.map((p) => <tr key={p.equipamento} className="border-b border-border/60"><td className="py-2 font-bold">{p.equipamento}</td><td className={textoTipo[p.tipo]}>{p.situacao}</td><td className="text-right font-bold text-alert">{p.paradoHa}</td><td className="pl-4">{p.motivo ?? "—"}</td></tr>)}</tbody></table>}</Card>
      <Card title="Menor MTBS no mês"><p className="-mt-2 mb-3 text-base text-muted-foreground">horas operando por parada · os que mais param</p><div className="grid grid-cols-[1fr_auto_auto] gap-x-6 border-b border-border pb-2 text-base font-bold text-mine"><span>Equipamento</span><span>MTBS</span><span>Parado agora</span></div>
        {parados.menorMTBS.length === 0 && <p className="py-4 text-center text-lg text-muted-foreground">Sem paradas no mês</p>}{parados.menorMTBS.map((m, i) => <div key={m.equipamento} className="grid grid-cols-[1fr_auto_auto] gap-x-6 border-b border-border/60 py-3 text-lg"><span>{i + 1}. <b>{m.equipamento}</b></span><b className="text-alert">{m.mtbsHoras === null ? "—" : <><AnimatedNumber value={m.mtbsHoras} /> h</>}</b><span className={m.paradoAgora ? "font-bold text-alert" : ""}>{m.paradoAgora ? "sim" : "não"}</span></div>)}
        {parados.menorMTBS.some((m) => m.paradoAgora) && <p className="mt-4 rounded-md bg-alert/10 p-3 text-center text-lg text-alert">Parado agora + MTBS baixo = <b>prioridade dupla</b></p>}
      </Card>
    </div>
  </div>;
}
