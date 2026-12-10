import { AnimatedNumber, Card, Pill, Bar } from "./Ui";
import { fmtDataBR, fmtPct, type Gestao, type GestaoFrota, type Situacao } from "@/lib/gestao";
import truckImg from "@/assets/truck.png";
import excImg from "@/assets/excavator.png";
import perfImg from "@/assets/perfuratriz.png.asset.json";
import carregImg from "@/assets/carregadeira.png.asset.json";

function Anim({ icone }: { icone: GestaoFrota["icone"] }) {
  if (icone === "caminhao") return <img src={truckImg} alt="Caminhão" className="tv-equipment-glow animate-truck-work h-10 w-14 shrink-0 object-contain" />;
  if (icone === "escavadeira") return <img src={excImg} alt="Escavadeira" className="tv-equipment-glow animate-dig h-10 w-14 shrink-0 object-contain" />;
  if (icone === "perfuratriz") return <img src={perfImg.url} alt="Perfuratriz" className="tv-equipment-glow animate-bounce-slow h-10 w-14 shrink-0 object-contain" />;
  return <span className="inline-block shrink-0 -scale-x-100"><img src={carregImg.url} alt="Carregadeira" className="tv-equipment-glow animate-bounce-fast h-10 w-14 shrink-0 object-contain" /></span>;
}
const st: Record<Situacao, string> = {
  d: "border-ok/60 bg-card text-foreground", c: "border-alert bg-alert text-primary-foreground",
  p: "border-warn bg-warn text-primary-foreground", v: "border-prev bg-prev text-primary-foreground",
  m: "border-muted-foreground bg-muted-foreground text-primary-foreground",
};
const corTipo: Record<Situacao, string> = { d: "bg-ok", c: "bg-alert", p: "bg-warn", v: "bg-prev", m: "bg-muted-foreground" };
const corDf = (df: number | null, meta: number) => df === null ? "text-muted-foreground" : df >= meta ? "text-ok" : meta - df > 10 ? "text-alert" : "text-gold";
const bgDf = (df: number | null, meta: number) => df === null ? "bg-muted-foreground" : df >= meta ? "bg-ok" : meta - df > 10 ? "bg-alert" : "bg-gold";

export function TelaFrota({ dados }: { dados: Gestao }) {
  const { cabecalho: cab, df, paradosPorMotivoHoje: motivos, frotas, preventivas } = dados;
  const pontos = df.serie.filter((p): p is { dia: string; df: number } => p.df !== null);
  const W = 300, H = 110;
  const valores = [...pontos.map((p) => p.df), df.meta];
  const min = Math.floor(Math.min(...valores) / 2) * 2 - 2;
  const max = Math.ceil(Math.max(...valores) / 2) * 2 + 2;
  const y = (v: number) => H - ((v - min) / (max - min)) * H;
  const x = (i: number) => (pontos.length <= 1 ? 0 : (i / (pontos.length - 1)) * W);
  const pts = pontos.map((p, i) => `${x(i)},${y(p.df)}`).join(" ");
  const passo = Math.max(2, Math.round((max - min) / 4 / 2) * 2);
  const grades: number[] = [];
  for (let g = Math.ceil(min / passo) * passo; g <= max; g += passo) grades.push(g);
  const passoX = Math.max(1, Math.ceil(pontos.length / 6));
  const diff = df.dia === null ? null : Math.round((df.dia - df.meta) * 10) / 10;
  const corDia = df.dia === null ? "text-muted-foreground" : df.dia >= df.meta ? "text-ok" : "text-gold";
  const maxMotivo = Math.max(1, ...motivos.itens.map((m) => m.horas));

  return <div className="space-y-4">
    <header className="flex flex-wrap items-start justify-between gap-4 rounded-lg border border-border bg-card px-6 py-4 shadow-sm">
      <div><h1 className="text-2xl font-extrabold uppercase text-mine">Gestão à Vista · Manutenção</h1>
        <p className="text-sm text-muted-foreground">{cab.turno && <>Turno {cab.turno} &nbsp;|&nbsp; </>}Dia {fmtDataBR(dados.dataReferencia)} &nbsp;|&nbsp; Atualizado {cab.atualizadoHora}{cab.dono && <> &nbsp;|&nbsp; Dono: {cab.dono}</>}</p></div>
      <div className="flex flex-wrap gap-2"><Pill><AnimatedNumber value={cab.totalEquipamentos} /> equipamentos</Pill><Pill t={cab.parados > 0 ? "alert" : "ok"}><AnimatedNumber value={cab.parados} /> parados</Pill>
        {cab.liberacoesPrevistasHoje !== null && <Pill><AnimatedNumber value={cab.liberacoesPrevistasHoje} /> liberações previstas hoje</Pill>}{cab.diasSemAcidente !== null && <Pill t="ok"><AnimatedNumber value={cab.diasSemAcidente} /> dias sem acidente</Pill>}</div>
    </header>
    <div className="grid grid-cols-[1fr_1.2fr_1.5fr] gap-4">
      <Card title={`DF do dia · até ${df.ate} (em horas)`} className="border-t-4 border-t-mine">
        <div className="flex flex-wrap items-end gap-6"><span className={`text-7xl font-extrabold ${corDia}`}><AnimatedNumber value={df.dia} decimals={1} suffix="%" pulse /></span><div className="pb-2 text-lg">Meta <b>{fmtPct(df.meta, 0)}</b><br />Mês <b><AnimatedNumber value={df.mes} decimals={1} suffix="%" /></b></div></div>
        {diff !== null && <p className={`mt-1 text-sm font-semibold ${diff >= 0 ? "text-ok" : "text-gold"}`}>{diff >= 0 ? `${diff.toLocaleString("pt-BR")} p.p. acima da meta` : `${Math.abs(diff).toLocaleString("pt-BR")} p.p. abaixo da meta`}</p>}
        {df.necessarioPorDia !== null && <p className="mt-4 border-t border-border pt-3 text-sm">Necessário até {df.ultimoDiaMes}: <b className="text-alert">{fmtPct(df.necessarioPorDia)} por dia</b></p>}
      </Card>
      <Card title="DF dia a dia · mês" right={<span className="text-sm font-bold text-gold">{fmtPct(df.mes)} DF acumulado</span>}>
        {pontos.length < 2 ? <p className="py-8 text-center text-sm text-muted-foreground">Dados insuficientes no mês</p> : <svg viewBox={`-24 -6 ${W + 30} ${H + 26}`} className="w-full" role="img" aria-label="Disponibilidade física dia a dia">
          {grades.map((g) => <g key={g}><line x1={0} x2={W} y1={y(g)} y2={y(g)} className="stroke-border" /><text x={-6} y={y(g) + 3} textAnchor="end" className="fill-muted-foreground text-[8px]">{g}</text></g>)}
          <line x1={0} x2={W} y1={y(df.meta)} y2={y(df.meta)} className="stroke-alert" strokeWidth={2} /><polyline points={pts} pathLength={1} fill="none" className="tv-chart-line stroke-mine" strokeWidth={2} />
          <circle cx={x(pontos.length - 1)} cy={y(pontos[pontos.length - 1].df)} r={3} className="tv-chart-endpoint" />
          {pontos.map((p, i) => i % passoX === 0 ? <text key={p.dia} x={x(i)} y={H + 14} textAnchor="middle" className="fill-muted-foreground text-[8px]">{Number(p.dia.slice(8, 10))}</text> : null)}
        </svg>}
      </Card>
      <Card title="Por que parados · horas hoje" right={motivos.percCorretiva !== null ? <span className="text-sm font-bold text-alert">{motivos.percCorretiva}% corretiva</span> : undefined}>
        {motivos.itens.length === 0 ? <p className="py-8 text-center text-sm text-muted-foreground">Nenhuma hora de manutenção registrada hoje</p> : motivos.itens.map((m) => <div key={m.rotulo} className="grid grid-cols-[1fr_150px] items-center gap-3"><Bar label={m.rotulo} value={m.horas} max={maxMotivo} color={corTipo[m.tipo]} right={`${m.horas} h`} /><span className="text-xs text-muted-foreground">{m.equipamentos.join(" · ")}</span></div>)}
      </Card>
    </div>
    <Card title="Quadro da frota" right={<div className="flex flex-wrap gap-4 text-xs font-semibold">{[["Disponível", "border-ok/60 bg-card"], ["Corretiva", "bg-alert"], ["Ag. peça", "bg-warn"], ["Preventiva", "bg-prev"]].map(([l, c]) => <span key={l} className="flex items-center gap-1.5"><i className={`h-3.5 w-3.5 rounded-sm border ${c}`} />{l}</span>)}</div>}>
      <div className="divide-y divide-border">{frotas.map((f) => <div key={f.nome} className="grid grid-cols-[230px_1fr_150px] items-center gap-4 py-2.5">
        <div className="flex items-center gap-3"><Anim icone={f.icone} /><div><p className="font-bold text-mine">{f.nome}</p><p className="text-xs text-muted-foreground">{f.sub}</p></div></div>
        <div className="flex flex-wrap gap-1">{f.equipamentos.map((e) => <div key={e.nome} className={`relative w-11 rounded-sm border px-0.5 py-0.5 text-center text-[10px] leading-tight ${st[e.situacao]}`}><b className="block">{e.id}</b>{e.extra && <span className="block font-bold">{e.extra}</span>}<span className="block">{e.pct === null ? "—" : `${e.pct}%`}</span></div>)}</div>
        <div className="flex items-center gap-2"><span className={`h-4 w-4 shrink-0 rounded-full ${bgDf(f.df, f.meta)}`} /><span className={`text-3xl font-extrabold ${corDf(f.df, f.meta)}`}><AnimatedNumber value={f.df} suffix="%" pulse /></span><span className="text-xs text-muted-foreground">meta {f.meta}%</span></div>
      </div>)}</div>
    </Card>
    <Card><div className="flex flex-wrap items-center gap-3"><div className="min-w-[200px]"><p className="text-sm font-bold uppercase text-mine">Preventivas do dia</p>{preventivas.total === 0 ? <p className="text-xl font-extrabold text-muted-foreground">Nenhuma hoje</p> : <p className={`text-xl font-extrabold ${preventivas.concluidas === preventivas.total ? "text-ok" : "text-alert"}`}>{preventivas.concluidas} de {preventivas.total} concluídas</p>}</div>
      {preventivas.itens.slice(0, 5).map((p) => { const ok = p.status === "Concluída"; return <div key={p.equipamento} className={`min-w-[170px] flex-1 rounded-md border-2 px-3 py-2 text-sm ${ok ? "border-mine" : "border-gold"}`}><b>{p.equipamento}</b><p className={`font-semibold ${ok ? "text-mine" : "text-gold"}`}>{p.status}{p.inicio ? ` · ${ok ? "início" : "desde"} ${p.inicio}` : ""}</p></div>; })}
      {preventivas.itens.length > 5 && <span className="text-sm font-bold text-muted-foreground">+{preventivas.itens.length - 5}</span>}
    </div></Card>
  </div>;
}
