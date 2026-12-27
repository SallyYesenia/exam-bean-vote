export interface Env {
  DB: D1Database;
  ADMIN_SECRET?: string;
}

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export async function getValidAccount(
  request: Request,
  db: D1Database
): Promise<string | null> {
  const raw = request.headers.get('X-Bean-Account')?.trim().toUpperCase();
  if (!raw) return null;
  const row = await db
    .prepare('SELECT code FROM accounts WHERE code = ? AND is_active = 1')
    .bind(raw)
    .first<{ code: string }>();
  return row?.code ?? null;
}

export function isAdmin(request: Request, env: Env): boolean {
  const secret = request.headers.get('X-Admin-Secret')?.trim();
  const expected = (env.ADMIN_SECRET || 'bean-admin-2026').trim();
  return Boolean(secret && secret === expected);
}

let schemaChecked = false;

export async function ensureRealNameColumn(db: D1Database): Promise<void> {
  if (schemaChecked) return;
  try {
    await db
      .prepare("ALTER TABLE profiles ADD COLUMN real_name TEXT NOT NULL DEFAULT ''")
      .run();
  } catch {
    // 列已存在时忽略错误
  }
  schemaChecked = true;
}
