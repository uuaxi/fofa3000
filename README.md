# 佛法三千·太虚境

Next.js 14 + Tailwind + React Three Fiber。读经、抄经、静坐、3D 云中寺、修行记录。

## 运行
```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```
可选：复制 `.env.example` 为 `.env.local` 调整 CBETA 接口地址。

## 功能
- 日日禅：每日法语、静坐计时（完成后写入记录）
- 藏经阁：本地经藏（心经全文、金刚经节选）段落对照、竖排、划词查名相、逐字抄经；CBETA 检索与按卷阅读（服务端代理）
- 云中寺：3D 禅堂、木鱼、敬香、莲花灯（本机持久化）、同浏览器多标签共修
- 菩提道场：统计、连续天数、28 日足迹、最近记录、导出 / 清空
- 音效全部由 Web Audio 合成；深浅色主题；数据仅存 localStorage

## 已知边界
- CBETA 接口的返回结构按公开文档编写，未在离线环境验证；接口变更时在 `src/lib/cbetaServer.ts` 与 `src/app/api/cbeta/*` 调整。
- “白话释义”为示例，非权威译本；扩充经文时请标注译者与来源。
- “共修者”目前只在同一浏览器的多个标签间可见；真正多人同房需要后端（见下一步）。

## 下一步
- 多人同房：Go / Node WebSocket 服务（内存房间即可），前端把 BroadcastChannel 换成 WebSocket
- 账号与云端同步、更多经典与人工校对的现代语译
