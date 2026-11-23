# Architecture rules

- Gate shared operational reads through the protected `public.dashboard_access` membership table; only trusted service operations may approve accounts, so signup cannot self-authorize.
- Keep authentication and site availability independent from dashboard data authorization; access approvals must never disable accounts or hosting.