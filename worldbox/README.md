# 上帝模拟器 · 离线版（worldbox）

B 站互动游戏《上帝模拟器》的纯静态离线搬运版本，可直接在 GitHub Pages 打开游玩，无需登录、无需 B 站 App。

- 线上地址：<https://zay448345045.github.io/web-games/worldbox/>
- 原始页面：`https://www.bilibilitoy.com/toy/shangdi/index.html`（经 B 站 toy 页 iframe 载入）

## 目录结构

```
worldbox/
├── index.html            # 游戏本体（单页内嵌 JS/CSS，已打补丁）
├── dev.js                # 开发者模式面板
├── guide/g1..g12.jpg     # 引导图鉴
├── audio/peace.mp3       # 和平 BGM
├── audio/war.mp3         # 战争 BGM
├── icon.png / manifest.webmanifest
└── README.md
```

## 与原版的差异

| 项目 | 原版 | 离线版 |
| --- | --- | --- |
| B 站 SDK（`toy-sdk.js`） | 必须加载，注入 `window.toy` | 移除，本地标记 `__sdkSt=-1` 直接放行启动 |
| 三连 / 关注解锁 | `unlocked()` 依 `S.fo` / `S.tri` 判定，未达成锁神临、巨龙、巨人、僵尸、创造模式 | 状态默认 `fo:1, tri:1`，`unlocked()` 恒为真 |
| 顶层打开跳回 B 站 | `if(window.self===window.top) location.replace(bilibili...)` | 整段移除 |
| 跳转 App 的裸调用 | `toy.navigate(...)` | 加 `window.toy &&` 守卫，失败不中断 |
| 开发者模式 | 仅 URL 参数 `?b4fx` | 面板 + `?dev` / `?developer` / `?b4fx` + `localStorage.guciv_dev=1` |

## 开发者模式

页面右上角 🛠 按钮或按 **F2** 打开面板：

- **无限神力**（F3）：每帧把神力补满到上限
- **模拟速度** 1× / 2× / 4× / 8×
- **导出 / 导入 / 清空存档**（F8 导出，存档键 `guciv_v1`）
- 实时状态：FPS、单位数、模拟时间、神力、沙盒标记、B4FX 开关

URL 追加 `?dev` 可开启原版内置的调试开关 `B4FX`：无限神力 + 跳过神迹 60 秒时间锁 + 跳过部分引导锁定。

> 注意：`?dev` 与 `localStorage.guciv_dev` 会改变游戏难度体验，正常游玩请直接访问根地址。

## 免责声明

代码与素材版权归哔哩哔哩及原作者所有。本仓库仅为个人离线备份与学习用途，请勿用于任何商业场景；若权利人提出异议，将立即删除。
