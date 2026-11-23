import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

function query(sql: string): Record<string, unknown>[] {
  const result = execFileSync('lovable', ['supabase', 'query', sql, '--json'], { encoding: 'utf8' });
  return JSON.parse(result).rows;
}

describe('Live dashboard access controls', () => {
  it('preserves authorization for every existing account', () => {
    const rows = query('SELECT count(*) AS missing FROM auth.users u WHERE NOT EXISTS (SELECT 1 FROM public.dashboard_access a WHERE a.user_id = u.id)');
    expect(Number(rows[0]?.missing)).toBe(0);
  });

  it('requires explicit approval on all 15 selected read policies', () => {
    const rows = query("SELECT tablename, qual FROM pg_policies WHERE schemaname = 'public' AND cmd = 'SELECT' AND 'authenticated' = ANY(roles) AND tablename IN ('tempo_ciclo','producao_diaria','tempo_detalhado','daily_production','planned_production','producao_equipamento','producao_frente','producao_view','viagens_acompanhamento','occurrences','locations','sync_logs','tempo_estado','spreadsheet_uploads','equipment')");
    expect(rows).toHaveLength(15);
    for (const row of rows) {
      expect(row.qual).toContain('dashboard_access');
      expect(row.qual).toContain('auth.uid()');
    }
  });

  it('prevents ordinary accounts from granting or revoking approval', () => {
    const rows = query("SELECT has_table_privilege('authenticated','public.dashboard_access','INSERT') AS insert_allowed, has_table_privilege('authenticated','public.dashboard_access','UPDATE') AS update_allowed, has_table_privilege('authenticated','public.dashboard_access','DELETE') AS delete_allowed");
    expect(rows[0]).toEqual({ insert_allowed: false, update_allowed: false, delete_allowed: false });
  });

  it('does not automatically approve new signups', () => {
    const rows = query("SELECT count(*) AS auto_approval_triggers FROM pg_trigger t JOIN pg_proc p ON p.oid=t.tgfoid WHERE t.tgrelid='auth.users'::regclass AND NOT t.tgisinternal AND p.prosrc ILIKE '%dashboard_access%'");
    expect(Number(rows[0]?.auto_approval_triggers)).toBe(0);
  });
});