REVOKE ALL ON public.dashboard_access FROM anon, authenticated;
GRANT SELECT ON public.dashboard_access TO authenticated;
GRANT ALL ON public.dashboard_access TO service_role;