import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { API_BASE } from "@/hooks/useDashboardApi";

const situacao = z.enum(["d", "c", "p", "v", "m"]);
const numero = z.number().finite();
const opcional = numero.nullable();
const frota = z.object({
  nome: z.string(), sub: z.string(), icone: z.enum(["caminhao", "escavadeira", "carregadeira", "perfuratriz"]),
  df: opcional, meta: numero, total: numero, disponiveis: numero,
  equipamentos: z.array(z.object({ nome: z.string(), id: z.union([z.string(), numero]), extra: z.string().nullish(), pct: opcional, situacao })),
});
export const gestaoSchema = z.object({
  dataReferencia: z.string(), desatualizado: z.boolean().optional(),
  cabecalho: z.object({ turno: z.union([z.string(), numero]).nullish(), atualizadoHora: z.string(), dono: z.string().nullish(), totalEquipamentos: numero, parados: numero, liberacoesPrevistasHoje: opcional, diasSemAcidente: opcional, paradosMais7d: numero }),
  df: z.object({ serie: z.array(z.object({ dia: z.string(), df: opcional })), meta: numero, dia: opcional, mes: opcional, ate: z.string(), necessarioPorDia: opcional, ultimoDiaMes: z.union([z.string(), numero]) }),
  paradosPorMotivoHoje: z.object({ percCorretiva: opcional, itens: z.array(z.object({ rotulo: z.string(), horas: numero, tipo: situacao, equipamentos: z.array(z.string()) })) }),
  frotas: z.array(frota),
  preventivas: z.object({ total: numero, concluidas: numero, itens: z.array(z.object({ equipamento: z.string(), status: z.string(), inicio: z.string().nullish() })) }),
  parados: z.object({ total: numero, tempoParado: z.object({ mais7d: numero, de3a7d: numero, de1a3d: numero, menos24h: numero }), porSituacao: z.array(z.object({ tipo: situacao, rotulo: z.string(), qtd: numero })), causasRepetidas: z.array(z.object({ motivo: z.string(), qtd: numero, equipamentos: z.array(z.string()) })), top10: z.array(z.object({ equipamento: z.string(), tipo: situacao, situacao: z.string(), paradoHa: z.string(), motivo: z.string().nullable() })), menorMTBS: z.array(z.object({ equipamento: z.string(), mtbsHoras: opcional, paradoAgora: z.boolean() })) }),
});
export type Gestao = z.infer<typeof gestaoSchema>;
export type GestaoFrota = z.infer<typeof frota>;
export type Situacao = z.infer<typeof situacao>;
export const GESTAO_API_URL = import.meta.env.VITE_GESTAO_API_URL || `${API_BASE}/gestao`;

export async function fetchGestao(signal?: AbortSignal): Promise<Gestao> {
  const url = new URL(GESTAO_API_URL);
  url.searchParams.set("ts", String(Date.now()));
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal?.aborted) controller.abort();
  signal?.addEventListener("abort", abort, { once: true });
  const timeout = setTimeout(abort, 8000);
  try {
    const response = await fetch(url.toString(), { signal: controller.signal, cache: "no-store" });
    if (!response.ok) throw new Error(`Gestão: HTTP ${response.status}`);
    return gestaoSchema.parse(await response.json());
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", abort);
  }
}
export function useGestao() {
  return useQuery({ queryKey: ["gestao-api", GESTAO_API_URL], queryFn: ({ signal }) => fetchGestao(signal), refetchInterval: 15_000, retry: false, refetchOnWindowFocus: false });
}
export function fmtDataBR(data: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(data);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : data;
}
export function fmtPct(valor: number | null, casas = 1) {
  return valor === null ? "—" : `${valor.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas })}%`;
}
