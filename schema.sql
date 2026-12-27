-- 1. 发放的用户账号表（仅凭账号登录，全站匿名展示）
CREATE TABLE IF NOT EXISTS accounts (
  code TEXT PRIMARY KEY,
  note TEXT DEFAULT '',
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 2. 匿名考生档案表（每个账号最多创建 50 份）
CREATE TABLE IF NOT EXISTS profiles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  creator_code TEXT NOT NULL,
  nickname TEXT NOT NULL,
  exam_type TEXT NOT NULL,
  persona_tag TEXT NOT NULL,
  manifesto TEXT NOT NULL,
  confidence INTEGER NOT NULL DEFAULT 50,
  bean_color TEXT NOT NULL DEFAULT '#FF4D8D',
  bean_face TEXT NOT NULL DEFAULT 'dizzy',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (creator_code) REFERENCES accounts(code)
);

-- 3. 匿名投票表（允许改票：同一账号对同一档案唯一一条记录，支持 UPSERT）
CREATE TABLE IF NOT EXISTS votes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  account_code TEXT NOT NULL,
  profile_id INTEGER NOT NULL,
  choice TEXT NOT NULL CHECK (choice IN ('pass', 'fail')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (account_code, profile_id),
  FOREIGN KEY (account_code) REFERENCES accounts(code),
  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_profiles_created_at ON profiles(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_votes_profile ON votes(profile_id);

-- 预置几个初始体验账号（上线后可通过管理后台继续批量生成）
INSERT OR IGNORE INTO accounts (code, note) VALUES
  ('BEAN-1001', '初始测试账号1'),
  ('BEAN-1002', '初始测试账号2'),
  ('BEAN-1003', '初始测试账号3'),
  ('BEAN-2026', '初始测试账号4');
