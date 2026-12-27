import { Env, ensureRealNameColumn, isAdmin, json } from '../_shared';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!isAdmin(request, env)) {
    return json({ error: '管理员口令错误' }, 401);
  }

  try {
    await ensureRealNameColumn(env.DB);
    const { results } = await env.DB.prepare(
      `SELECT
        p.id,
        p.creator_code,
        p.nickname,
        p.real_name,
        p.exam_type,
        p.persona_tag,
        p.manifesto,
        p.confidence,
        p.bean_color,
        p.bean_face,
        p.created_at,
        COALESCE(SUM(CASE WHEN v.choice = 'pass' THEN 1 ELSE 0 END), 0) AS pass_count,
        COALESCE(SUM(CASE WHEN v.choice = 'fail' THEN 1 ELSE 0 END), 0) AS fail_count
       FROM profiles p
       LEFT JOIN votes v ON v.profile_id = p.id
       GROUP BY p.id
       ORDER BY p.created_at DESC, p.id DESC`
    ).all();

    return json({ profiles: results ?? [] });
  } catch (err) {
    return json({ error: `查询档案失败：${String(err)}` }, 500);
  }
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!isAdmin(request, env)) {
    return json({ error: '管理员口令错误' }, 401);
  }

  try {
    const body = (await request.json()) as {
      action?: 'update' | 'delete';
      id?: number;
      nickname?: string;
      real_name?: string;
      exam_type?: string;
      persona_tag?: string;
      manifesto?: string;
      confidence?: number;
      bean_color?: string;
      bean_face?: string;
    };

    const id = Number(body.id);
    if (!Number.isInteger(id) || id <= 0) {
      return json({ error: '无效的档案 ID' }, 400);
    }

    if (body.action === 'delete') {
      await env.DB.prepare('DELETE FROM votes WHERE profile_id = ?').bind(id).run();
      await env.DB.prepare('DELETE FROM profiles WHERE id = ?').bind(id).run();
      return json({ ok: true });
    }

    if (body.action === 'update') {
      await ensureRealNameColumn(env.DB);
      const nickname = (body.nickname ?? '').trim().slice(0, 24);
      const realName = (body.real_name ?? '').trim().slice(0, 24);
      const examType = (body.exam_type ?? '').trim().slice(0, 20);
      const personaTag = (body.persona_tag ?? '').trim().slice(0, 24);
      const manifesto = (body.manifesto ?? '').trim().slice(0, 120);
      const confidence = Math.min(100, Math.max(0, Math.round(Number(body.confidence ?? 50))));
      const beanColor = (body.bean_color ?? '#FF4D8D').trim().slice(0, 20);
      const beanFace = (body.bean_face ?? 'dizzy').trim().slice(0, 20);

      if (!nickname || !examType || !manifesto) {
        return json({ error: '花名、目标考试和宣言不能为空' }, 400);
      }

      await env.DB.prepare(
        `UPDATE profiles
         SET nickname = ?, real_name = ?, exam_type = ?, persona_tag = ?, manifesto = ?,
             confidence = ?, bean_color = ?, bean_face = ?
         WHERE id = ?`
      )
        .bind(nickname, realName, examType, personaTag, manifesto, confidence, beanColor, beanFace, id)
        .run();

      return json({ ok: true });
    }

    return json({ error: '未知操作' }, 400);
  } catch (err) {
    return json({ error: `档案操作失败：${String(err)}` }, 500);
  }
};
