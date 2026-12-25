# N1 LAB 手动上传到 GitHub（更新 Pages）

目标仓库：`https://github.com/heiziheizi123/n1-lab`
线上站点：`https://heiziheizi123.github.io/n1-lab/`（由 **main 分支根目录** 自动发布）

新版站点已打包好，直接把文件传到 **main 分支根目录** 即可，保存后 1–3 分钟 Pages 会自动重新发布，刷新线上地址就能看到暖色主题、学习日历、学时累计和 DIY 拼贴。

---

## 最省事做法（推荐，一次搞定）

1. 解压 `n1-lab-github-deploy.zip`，得到一个文件夹（里面是 `index.html`、`assets/`、`preview/` 等全部文件）。
2. 打开 `https://github.com/heiziheizi123/n1-lab`，确认当前分支是 **main**（不是 feature/public-no-login）。
3. 点 **Add file → Upload files**。
4. 把解压出来的**全部文件和文件夹**（包括 `assets`、`preview`、`tests` 三个文件夹一起）全选，拖进上传区域。
   - 同名文件（如 `index.html`）会自动覆盖为新版；
   - 新文件/文件夹会自动新增。
5. 拉到最下方，在 Commit changes 填一句说明，例如 `同步暖色主题、学习日历/学时与 DIY 拼贴`，点 **Commit changes**。
6. 等待 1–3 分钟，打开 `https://heiziheizi123.github.io/n1-lab/` 强制刷新（Ctrl+F5）验收。

> 关键：`assets/` 目录必须一起上传，否则新版首页的样式和增强脚本会 404、页面失效。

---

## 精确变更清单（只想改动必要文件时对照）

**必须覆盖（4 个文件）**
- `index.html` —— 新版首页（引入 assets、暖色主题、日历/学时等）
- `README.md`
- `NIGHT_HANDOFF.md`
- `questions-setup.sql`

**必须新增（7 个文件）**
- `assets/enhancements.css`
- `assets/enhancements.js`
- `preview/index.html`
- `preview/backdrop-soft.jpg`
- `tests/app.test.js`
- `package.json`
- `.gitignore`

**与线上完全一致，无需上传（4 个文件）**
- `admin.html`
- `admin-setup.sql`
- `question-batch-001.json`
- `supabase-setup.sql`

---

## 上传后如何确认成功

打开线上站点后，任意一条满足即表示新版已生效：
- 页面是奶油米白 + 赤陶橙的暖色风格（旧版是蓝紫色）；
- 访问 `https://heiziheizi123.github.io/n1-lab/assets/enhancements.js` 返回内容而不是 404；
- 左侧导航出现「学习日历」等新页面。

若超过 5 分钟仍是旧版：进仓库 **Settings → Pages**，确认 Source 为 `Deploy from a branch`、分支为 `main`、目录为 `/ (root)`；或在 **Actions** 里看是否有构建失败。

---

## 附：为什么这次是手动上传

本机到 `github.com` 的直连当前不稳定（DNS 解析到异常 IP、443 超时），且本机未保存 GitHub 登录凭据，所以命令行自动推送会卡住。手动在浏览器上传不受此影响。若之后想恢复命令行自动推送，可在网络正常时执行 `git push origin feature/public-no-login` 并按提示授权一次即可。
