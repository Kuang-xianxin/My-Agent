# My Agent Config

我的 Cursor Agent 使用习惯配置仓库。

## 包含内容

- `skills/` - 所有 Skill 文件
  - `codex/` - Codex 平台 Skills（cloudflare-deploy, render-deploy, spreadsheets, slides）
  - `cursor/` - Cursor 个人 Skills（ccd-memory-card, playwright-cli, server-deploy）
  - `cursor-skills/` - Cursor 内置 Skills（babysit, canvas, create-hook, create-rule, create-skill, sdk, split-to-prs, statusline, update-cursor-settings）
- `rules/` - 所有 Rule 文件
  - `global/` - 全局规则（AGENTS.md 同步、删除确认）
  - `empty-window/` - 当前项目规则（防批量删除、输出质量验证、禁止冗余代码）
  - `worktrees/` - 其他 worktree 规则（onu, tjp, eih）
- `README.md` - 项目说明

## 来源

所有文件均从以下路径备份：
- `C:\Users\QQ276\.codex\skills\`
- `C:\Users\QQ276\.cursor\skills\`
- `C:\Users\QQ276\.cursor\skills-cursor\`
- `C:\Users\QQ276\.cursor\rules\`
- `C:\Users\QQ276\.cursor\projects\empty-window\.cursor\rules\`
- `C:\Users\QQ276\.cursor\worktrees\___\`
