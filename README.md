# N1 LAB

一个面向 JLPT N1 的静态练习网站，包含词汇、文法、阅读、错题本、学习统计和限时模拟考试。

## 当前分支说明

- 学习端无需登录，学习记录保存在浏览器 `localStorage`。
- 已审核题目从 Supabase 匿名只读加载；网络失败时自动使用内置题目。
- 管理后台 `admin.html` 仍需管理员登录，匿名用户不能新增、修改或删除题目。
- 换设备或清除浏览器数据前，请在“设置与数据”中导出 JSON 备份。

## 部署前数据库更新

在 Supabase SQL Editor 运行最新版 `questions-setup.sql`，将已审核题目的读取权限开放给 `anon` 和 `authenticated`。RLS 仍限制匿名用户只能读取 `status = 'approved'` 的题目。

## 本地预览

这是纯静态项目，可以直接打开 `index.html`，或在仓库目录运行任意静态文件服务器。
