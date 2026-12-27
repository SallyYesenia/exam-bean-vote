import { Env, ensureRealNameColumn, getValidAccount, json } from './_shared';

const MAX_PROFILES_PER_ACCOUNT = 50;

interface ProfileRow {
  id: number;
  nickname: string;
  real_name: string;
  exam_type: string;
  persona_tag: string;
  manifesto: string;
  confidence: number;
  bean_color: string;
  bean_face: string;
  created_at: string;
  pass_count: number;
  fail_count: number;
  my_vote: 'pass' | 'fail' | null;
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  await ensureRealNameColumn(env.DB);
  const accountCode = await getValidAccount(request, env.DB);

  // 未登录纯路人绝不返回 real_name，仅登录用户可见真名
  const realNameExpr = accountCode ? 'p.real_name' : "'' AS real_name";

  const sql = `
    SELECT
      p.id,
      p.nickname,
      ${realNameExpr},
      p.exam_type,
      p.persona_tag,
      p.manifesto,
      p.confidence,
      p.bean_color,
      p.bean_face,
      p.created_at,
      COALESCE(SUM(CASE WHEN v.choice = 'pass' THEN 1 ELSE 0 END), 0) AS pass_count,
      COALESCE(SUM(CASE WHEN v.choice = 'fail' THEN 1 ELSE 0 END), 0) AS fail_count,
      MAX(CASE WHEN v.account_code = ? THEN v.choice ELSE NULL END) AS my_vote
    FROM profiles p
    LEFT JOIN votes v ON v.profile_id = p.id
    GROUP BY p.id
    ORDER BY p.created_at DESC, p.id DESC
  `;

  const { results } = await env.DB.prepare(sql)
    .bind(accountCode ?? '')
    .all<ProfileRow>();

  let myCreatedCount = 0;
  if (accountCode) {
    const cntRow = await env.DB.prepare(
      'SELECT COUNT(*) AS cnt FROM profiles WHERE creator_code = ?'
    )
      .bind(accountCode)
      .first<{ cnt: number }>();
    myCreatedCount = cntRow?.cnt ?? 0;
  }

  return json({
    profiles: results ?? [],
    authenticated: Boolean(accountCode),
    myCreatedCount,
    maxProfiles: MAX_PROFILES_PER_ACCOUNT,
  });
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  await ensureRealNameColumn(env.DB);
  const accountCode = await getValidAccount(request, env.DB);
  if (!accountCode) {
    return json({ error: '纯路人仅可围观，输入发放账号后才能建立考生档案哦！' }, 401);
  }

  const cntRow = await env.DB.prepare(
    'SELECT COUNT(*) AS cnt FROM profiles WHERE creator_code = ?'
  )
    .bind(accountCode)
    .first<{ cnt: number }>();

  const currentCount = cntRow?.cnt ?? 0;
  if (currentCount >= MAX_PROFILES_PER_ACCOUNT) {
    return json(
      { error: `每个账号最多只能建立 ${MAX_PROFILES_PER_ACCOUNT} 份考生档案！` },
      400
    );
  }

  try {
    const body = (await request.json()) as {
      nickname?: string;
      realName?: string;
      examType?: string;
      personaTag?: string;
      manifesto?: string;
      confidence?: number;
      beanColor?: string;
      beanFace?: string;
    };

    const nickname = (body.nickname ?? '').trim().slice(0, 24);
    const realName = (body.realName ?? '').trim().slice(0, 24);
    const examType = (body.examType ?? '').trim().slice(0, 20);
    const personaTag = (body.personaTag ?? '').trim().slice(0, 24);
    const manifesto = (body.manifesto ?? '').trim().slice(0, 120);
    const confidence = Math.min(100, Math.max(0, Math.round(Number(body.confidence ?? 50))));
    const beanColor = (body.beanColor ?? '#FF4D8D').trim().slice(0, 20);
    const beanFace = (body.beanFace ?? 'dizzy').trim().slice(0, 20);

    if (!nickname || !examType || !manifesto) {
      return json({ error: '外面的名字、目标考试和备考宣言不能为空！' }, 400);
    }

    const res = await env.DB.prepare(
      `INSERT INTO profiles (creator_code, nickname, real_name, exam_type, persona_tag, manifesto, confidence, bean_color, bean_face)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        accountCode,
        nickname,
        realName,
        examType,
        personaTag || '玄学上岸型',
        manifesto,
        confidence,
        beanColor,
        beanFace
      )
      .run();

    const id = res.meta.last_row_id;
    const created = await env.DB.prepare(
      `SELECT id, nickname, real_name, exam_type, persona_tag, manifesto, confidence, bean_color, bean_face, created_at,
              0 AS pass_count, 0 AS fail_count, NULL AS my_vote
       FROM profiles WHERE id = ?`
    )
      .bind(id)
      .first();

    return json({ ok: true, profile: created, myCreatedCount: currentCount + 1 }, 201);
  } catch {
    return json({ error: '建档数据格式错误' }, 400);
  }
};
