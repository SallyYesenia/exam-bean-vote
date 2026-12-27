import { Env, getValidAccount, json } from './_shared';

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const accountCode = await getValidAccount(request, env.DB);
  if (!accountCode) {
    return json({ error: '纯路人仅可围观，输入发放账号后才能投票哦！' }, 401);
  }

  try {
    const body = (await request.json()) as {
      profileId?: number;
      choice?: string;
    };
    const profileId = Number(body.profileId);
    const choice = body.choice;

    if (!Number.isInteger(profileId) || profileId <= 0) {
      return json({ error: '无效的考生档案 ID' }, 400);
    }
    if (choice !== 'pass' && choice !== 'fail') {
      return json({ error: '投票选项必须是 pass 或 fail' }, 400);
    }

    const exists = await env.DB.prepare('SELECT id FROM profiles WHERE id = ?')
      .bind(profileId)
      .first();
    if (!exists) {
      return json({ error: '该考生档案不存在或已被移除' }, 404);
    }

    // 允许改票：存在则更新，不存在则插入
    await env.DB.prepare(
      `INSERT INTO votes (account_code, profile_id, choice, updated_at)
       VALUES (?, ?, ?, datetime('now'))
       ON CONFLICT(account_code, profile_id) DO UPDATE SET
         choice = excluded.choice,
         updated_at = datetime('now')`
    )
      .bind(accountCode, profileId, choice)
      .run();

    const stats = await env.DB.prepare(
      `SELECT
        COALESCE(SUM(CASE WHEN choice = 'pass' THEN 1 ELSE 0 END), 0) AS pass_count,
        COALESCE(SUM(CASE WHEN choice = 'fail' THEN 1 ELSE 0 END), 0) AS fail_count
       FROM votes WHERE profile_id = ?`
    )
      .bind(profileId)
      .first<{ pass_count: number; fail_count: number }>();

    return json({
      ok: true,
      profileId,
      my_vote: choice,
      pass_count: stats?.pass_count ?? 0,
      fail_count: stats?.fail_count ?? 0,
    });
  } catch {
    return json({ error: '投票请求格式错误' }, 400);
  }
};
