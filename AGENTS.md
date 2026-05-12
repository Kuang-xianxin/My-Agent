# My Agent Config

我的 Cursor Agent 使用习惯配置仓库（云备份源）。

## 包含内容

- `rules/global/` - **全局规则备份**（规则文件存放在 Cursor 全局目录 `C:\Users\QQ276\.cursor\rules\`，本目录为备份副本）
  - `config-sync.mdc` - 个性化配置云备份同步规则
  - `agents-md-sync.mdc` - AGENTS.md 项目记忆管理规则
  - `delete-confirmation.mdc` - 批量删除确认规则
- `rules/empty-window/` - 当前项目规则（防批量删除、输出质量验证、禁止冗余代码）
- `rules/worktrees/` - 其他 worktree 规则（onu, tjp, eih）
- `skills/` - 所有 Skill 文件备份
  - `codex/` - Codex 平台 Skills（cloudflare-deploy, render-deploy, slides, spreadsheets）
  - `cursor/` - Cursor 个人 Skills（ccd-memory-card, playwright-cli, server-deploy）
  - `cursor-skills/` - Cursor 内置 Skills（babysit, canvas, create-hook, create-rule, create-skill, sdk, split-to-prs, statusline, update-cursor-settings）

## 同步架构

```
C:\Users\QQ276\.cursor\rules\   ← Cursor 实际加载的规则
         ↓                       ↑ 每次变更自动同步
d:\my progect\My-Agent          |
         ↓                      ↑
     GitHub (push)
```

## 同步规则

详见 `rules/global/config-sync.mdc`。每次 rules 或 skills 变更后会自动同步到本项目并创建 git commit，用户手动 push 到 GitHub 即可云备份。

## 来源

所有文件均从以下路径备份：

- `C:\Users\QQ276\.cursor\rules\` → `rules/global/`
- `C:\Users\QQ276\.codex\skills\` → `skills/codex/`
- `C:\Users\QQ276\.cursor\skills\` → `skills/cursor/`
- `C:\Users\QQ276\.cursor\skills-cursor\` → `skills/cursor-skills/`
- `C:\Users\QQ276\.cursor\projects\empty-window\.cursor\rules\` → `rules/empty-window/`
- `C:\Users\QQ276\.cursor\worktrees\___\` → `rules/worktrees/`

