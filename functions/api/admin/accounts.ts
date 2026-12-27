import { Env, isAdmin, json } from '../_shared';

function randomCode(prefix: string): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${suffix}`;
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!isAdmin(request, env)) {
    return json({ error: '管理员口令错误' }, 401);
  }

  const { results } = await env.DB.prepare(
    `SELECT a.code, a.note, a.is_active, a.created_at,
            COUNT(DISTINCT p.id) AS profile_count,
            COUNT(DISTINCT v.id) AS vote_count
     FROM accounts a
     LEFT JOIN profiles p ON p.creator_code = a.code
     LEFT JOIN votes v ON v.account_code = a.code
     GROUP BY a.code
     ORDER BY a.created_at DESC`
  ).all();

  return json({ accounts: results ?? [] });
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!isAdmin(request, env)) {
    return json({ error: '管理员口令错误' }, 401);
  }

  try {
    const body = (await request.json()) as {
      action?: 'batch' | 'toggle' | 'delete_profile';
      count?: number;
      prefix?: string;
      note?: string;
      code?: string;
      is_active?: number;
      profileId?: number;
    };

    if (body.action === 'batch') {
      const count = Math.min(100, Math.max(1, Math.round(Number(body.count ?? 10))));
      const prefix = (body.prefix || 'BEAN').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) || 'BEAN';
      const note = (body.note || '').trim().slice(0, 40);
      const created: string[] = [];

      for (let i = 0; i < count; i++) {
        for (let retry = 0; retry < 5; retry++) {
          const code = randomCode(prefix);
          try {
            await env.DB.prepare('INSERT INTO accounts (code, note) VALUES (?, ?)')
              .bind(code, note)
              .run();
            created.push(code);
            break;
          } catch {
            // collision, retry
          }
        }
      }
      return json({ ok: true, created });
    }

    if (body.action === 'toggle' && body.code) {
      const active = body.is_active ? 1 : 0;
      await env.DB.prepare('UPDATE accounts SET is_active = ? WHERE code = ?')
        .bind(active, body.code.trim().toUpperCase())
        .run();
      return json({ ok: true });
    }

    if (body.action === 'delete_profile' && body.profileId) {
      await env.DB.prepare('DELETE FROM profiles WHERE id = ?')
        .bind(Number(body.profileId))
        .run();
      return json({ ok: true });
    }

    return json({ error: '未知操作' }, 400);
  } catch {
    return json({ error: '管理操作失败' }, 400);
  }
};
