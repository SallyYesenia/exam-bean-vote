import { Env, json } from './_shared';

export const MAX_PROFILES_PER_ACCOUNT = 50;

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const body = (await request.json()) as { code?: string };
    const code = body?.code?.trim().toUpperCase();
    if (!code) {
      return json({ error: '请输入发放的通行证账号！' }, 400);
    }

    const account = await env.DB.prepare(
      'SELECT code, is_active FROM accounts WHERE code = ?'
    )
      .bind(code)
      .first<{ code: string; is_active: number }>();

    if (!account) {
      return json({ error: '通行证账号不存在，请联系管理员领取！' }, 401);
    }
    if (!account.is_active) {
      return json({ error: '该通行证账号已被停用！' }, 403);
    }

    const countRow = await env.DB.prepare(
      'SELECT COUNT(*) AS cnt FROM profiles WHERE creator_code = ?'
    )
      .bind(account.code)
      .first<{ cnt: number }>();

    return json({
      ok: true,
      code: account.code,
      createdCount: countRow?.cnt ?? 0,
      maxProfiles: MAX_PROFILES_PER_ACCOUNT,
    });
  } catch {
    return json({ error: '请求格式错误' }, 400);
  }
};
