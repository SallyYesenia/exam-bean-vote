# 谁能考得上？！(exam-bean-vote)

糖豆人（Fall Guys）糖果色风格的匿名考生投票娱乐网站。

## 核心规则
- **纯路人围观**：未登录访客可浏览考场大厅与实时票数，不可建档或投票。
- **凭号匿名上车**：输入管理员发放的通行证账号（如 `BEAN-1001`）即可解锁建档与投票，前台全员匿名。
- **允许改票**：同一账号对同一考生可随时改投「考得上」或「考不上」。
- **建档上限**：每个账号最多建立 **50 份** 考生档案。

## 部署到 Cloudflare Pages + D1
1. 在 Cloudflare 控制台创建 D1 数据库 `exam-bean-vote-db`，执行 `schema.sql` 初始化表结构。
2. 在 Cloudflare Pages 中关联 GitHub 仓库 `SallyYesenia/exam-bean-vote`：
   - 构建命令：`npm run build`
   - 输出目录：`dist`
3. 在 Pages 项目 **Settings → Functions → D1 database bindings** 中添加绑定：
   - Variable name：`DB`
   - D1 database：`exam-bean-vote-db`
4. 在 **Settings → Environment variables** 中添加 `ADMIN_SECRET`（用于解锁网页底部「发号管理」后台）。
