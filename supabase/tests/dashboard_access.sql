-- Regression checks: run in a privileged PostgreSQL test session.
-- All test records and role changes are rolled back.
BEGIN;
CREATE TEMP TABLE expected_dashboard_counts (name text PRIMARY KEY, total bigint);
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['tempo_ciclo','producao_diaria','tempo_detalhado','daily_production','planned_production','producao_equipamento','producao_frente','producao_view','viagens_acompanhamento','occurrences','locations','sync_logs','tempo_estado','spreadsheet_uploads','equipment'] LOOP
    EXECUTE format('INSERT INTO expected_dashboard_counts SELECT %L, count(*) FROM public.%I', t, t);
  END LOOP;
  IF EXISTS (SELECT 1 FROM auth.users u LEFT JOIN public.dashboard_access a ON a.user_id = u.id WHERE a.user_id IS NULL) THEN
    RAISE EXCEPTION 'An existing account lost data authorization';
  END IF;
  IF has_table_privilege('authenticated','public.dashboard_access','INSERT') OR has_table_privilege('authenticated','public.dashboard_access','UPDATE') OR has_table_privilege('authenticated','public.dashboard_access','DELETE') THEN
    RAISE EXCEPTION 'An ordinary account can approve itself';
  END IF;
END $$;
GRANT SELECT ON expected_dashboard_counts TO authenticated;
INSERT INTO public.dashboard_access (user_id) VALUES ('00000000-0000-4000-8000-000000000001');
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',true);
DO $$
DECLARE r record; actual bigint;
BEGIN
  FOR r IN SELECT * FROM expected_dashboard_counts LOOP
    EXECUTE format('SELECT count(*) FROM public.%I',r.name) INTO actual;
    IF actual <> 0 THEN RAISE EXCEPTION 'Unapproved account accessed %',r.name; END IF;
  END LOOP;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',true);
DO $$
DECLARE r record; actual bigint;
BEGIN
  FOR r IN SELECT * FROM expected_dashboard_counts LOOP
    EXECUTE format('SELECT count(*) FROM public.%I',r.name) INTO actual;
    IF actual <> r.total THEN RAISE EXCEPTION 'Approved account lost access to %',r.name; END IF;
  END LOOP;
END $$;
ROLLBACK;