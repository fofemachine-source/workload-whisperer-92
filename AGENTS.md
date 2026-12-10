# Architecture rules

- Gate shared operational reads through the protected `public.dashboard_access` membership table; only trusted service operations may approve accounts, so signup cannot self-authorize.
- Keep authentication and site availability independent from dashboard data authorization; access approvals must never disable accounts or hosting.
- Register the TV experience through React Router at /tv and import the existing named OpsCenter; isolate panel styles so the operational screen and / stay unchanged.
- Fetch maintenance and stopped-equipment data once through useGestao, validate the API contract, and retain the last valid response on failure; never manufacture operational data.