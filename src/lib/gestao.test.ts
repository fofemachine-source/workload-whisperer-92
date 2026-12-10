import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement, type ReactNode } from "react";
import { cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { fetchGestao, GESTAO_API_URL, gestaoSchema, useGestao } from "./gestao";

// Empty API contract only: no invented equipment or production values.
const emptyResponse = {
  dataReferencia: "2026-12-10", cabecalho: { atualizadoHora: "13:21", totalEquipamentos: 0, parados: 0, liberacoesPrevistasHoje: null, diasSemAcidente: null, paradosMais7d: 0 },
  df: { serie: [], meta: 0, dia: null, mes: null, ate: "13:21", necessarioPorDia: null, ultimoDiaMes: "31" },
  paradosPorMotivoHoje: { percCorretiva: null, itens: [] }, frotas: [], preventivas: { total: 0, concluidas: 0, itens: [] },
  parados: { total: 0, tempoParado: { mais7d: 0, de3a7d: 0, de1a3d: 0, menos24h: 0 }, porSituacao: [], causasRepetidas: [], top10: [], menorMTBS: [] },
};
afterEach(() => { cleanup(); vi.restoreAllMocks(); });
it("requests only the real API with cache disabled and preserves its response", async () => {
  const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify(emptyResponse)));
  expect(await fetchGestao()).toEqual(emptyResponse);
  const [url, options] = fetchMock.mock.calls[0];
  expect(String(url)).toContain(GESTAO_API_URL);
  expect(new URL(String(url)).searchParams.get("ts")).toMatch(/^\d+$/);
  expect(options?.cache).toBe("no-store");
});
it("rejects missing data rather than fabricating values", () => {
  expect(gestaoSchema.safeParse({}).success).toBe(false);
});
it("shares one fetch between consumers and keeps the last response after a failed refresh", async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response(JSON.stringify(emptyResponse))).mockRejectedValue(new Error("offline"));
  const wrapper = ({ children }: { children: ReactNode }) => createElement(QueryClientProvider, { client }, children);
  const { result } = renderHook(() => ({ first: { ...useGestao() }, second: { ...useGestao() } }), { wrapper });
  await waitFor(() => expect(result.current.first.data).toEqual(emptyResponse));
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(result.current.second.data).toEqual(emptyResponse);
  await client.invalidateQueries({ queryKey: ["gestao-api"] });
  await waitFor(() => expect(result.current.first.isError).toBe(true));
  expect(result.current.first.data).toEqual(emptyResponse);
  client.clear();
});
