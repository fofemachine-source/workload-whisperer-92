CREATE TABLE public.dashboard_access (
  user_id uuid PRIMARY KEY,
  approved_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.dashboard_access TO authenticated;
GRANT ALL ON public.dashboard_access TO service_role;
ALTER TABLE public.dashboard_access ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Approved accounts can read their own membership" ON public.dashboard_access FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
COMMENT ON TABLE public.dashboard_access IS 'Explicit dashboard access approvals; no signup auto-enrollment. Managed only by trusted service operations.';
INSERT INTO public.dashboard_access (user_id) SELECT id FROM auth.users;
ALTER POLICY "tempo_ciclo leitura autenticada" ON public.tempo_ciclo USING ((SELECT auth.uid()) IN (SELECT user_id FROM public.dashboard_access));
ALTER POLICY "Auth read producao_diaria" ON public.producao_diaria USING ((SELECT auth.uid()) IN (SELECT user_id FROM public.dashboard_access));
ALTER POLICY "tempo_detalhado leitura autenticada" ON public.tempo_detalhado USING ((SELECT auth.uid()) IN (SELECT user_id FROM public.dashboard_access));
ALTER POLICY "Auth read daily_production" ON public.daily_production USING ((SELECT auth.uid()) IN (SELECT user_id FROM public.dashboard_access));
ALTER POLICY "Auth read planned_production" ON public.planned_production USING ((SELECT auth.uid()) IN (SELECT user_id FROM public.dashboard_access));
ALTER POLICY "Leitura autenticada produção equipamento" ON public.producao_equipamento USING ((SELECT auth.uid()) IN (SELECT user_id FROM public.dashboard_access));
ALTER POLICY "Leitura autenticada produção frente" ON public.producao_frente USING ((SELECT auth.uid()) IN (SELECT user_id FROM public.dashboard_access));
ALTER POLICY "producao_view leitura autenticada" ON public.producao_view USING ((SELECT auth.uid()) IN (SELECT user_id FROM public.dashboard_access));
ALTER POLICY "viagens leitura autenticada" ON public.viagens_acompanhamento USING ((SELECT auth.uid()) IN (SELECT user_id FROM public.dashboard_access));
ALTER POLICY "Auth read occurrences" ON public.occurrences USING ((SELECT auth.uid()) IN (SELECT user_id FROM public.dashboard_access));
ALTER POLICY "Auth read locations" ON public.locations USING ((SELECT auth.uid()) IN (SELECT user_id FROM public.dashboard_access));
ALTER POLICY "sync_logs leitura autenticada" ON public.sync_logs USING ((SELECT auth.uid()) IN (SELECT user_id FROM public.dashboard_access));
ALTER POLICY "tempo_estado leitura autenticada" ON public.tempo_estado USING ((SELECT auth.uid()) IN (SELECT user_id FROM public.dashboard_access));
ALTER POLICY "Auth read spreadsheet_uploads" ON public.spreadsheet_uploads USING ((SELECT auth.uid()) IN (SELECT user_id FROM public.dashboard_access));
ALTER POLICY "Auth read equipment" ON public.equipment USING ((SELECT auth.uid()) IN (SELECT user_id FROM public.dashboard_access));