# Town 面板终审 — 实测缺陷清单

视口 1600×1000（另测 1280×800 / 1024×700），Chromium 1255，dpr 2；服务器 `PORT=5301 node scripts/serve.mjs`。
主截图：`review/audits/shots/town-panel-whole.png`、`shots/town-zoom-topright.png`、`shots/town-zoom-bottomleft.png`（脚本次级截图均在同目录）。所有数字来自 getComputedStyle / getBoundingClientRect / 像素采样，未改任何 src 或 CSS。

## 8 状态实测（pageerror + console error 全程监听）

| 状态 | 截图 | 报错 |
|---|---|---|
| 默认 | state-1-default.png | 无 |
| 点邻居 June Alder | state-2-neighbor-clicked.png | 无 |
| Promises 空状态 | state-3-promises.png | 无 |
| Hotel projects | state-4-projects.png | 无 |
| Calendar | state-5-calendar.png | 无 |
| 面板打开时报错 toast | state-6-toast.png | 无 |
| 按 Escape 关闭 | state-7-after-escape.png（dialog 隐藏、`hotel.mode.panel`=null） | 无 |
| 冬季（day 49 存档导入） | state-8-winter.png | 无 |

## 缺陷

### [P1] 默认 Neighbors 视图把第二个行动按钮切在面板底边，且没有任何滚动提示
- 证据：`game-type.css:77` `.town-sheet{max-height:41%;overflow:auto}`。实测 sheet clientH 353 / scrollH 416（63px 在折线下）；按钮 “Listen, but make no promise · 25 min” rect y918–971（高 53），面板底边 930 → 仅 12px 可见，按钮文字整行在边界外。sheet offsetWidth=clientWidth=1010、`scrollbar-width:thin`+透明轨道，滚动中截图 `shots/scrollbar-during.png` 也无滚动条像素。1024×700 时 scrollH 443/clientH 269，左侧导航 “June Alder” 底部溢出 57px；1280×800 溢出 133px。见 `shots/town-zoom-bottomleft.png`、`shots/probe-tab-neighbors.png`。
- 最小改法：`#dialog[data-panel=town] .town-sheet{max-height:calc(100% - 120px)}`。

### [P2] 邻居标签按面板百分比定位，底图是 cover，窗口比例一变就滑出建筑
- 证据：`src/app.mjs:775` 坐标为 15/36、84/19、46/36、73/34(%)；`game-type.css:69,178` `background-size:cover`。折算到图像空间（图 1374×1145）：Arthur Bell 竖坐标 36.00%→37.42%→38.89%（1600×1000 / 1280×800 / 1024×700），漂移 33 图像像素。`shots/state-1-default.png` 中标签横在屋顶上，`shots/state-10-1024x700.png` 中已滑到该建筑下方的路缘。
- 最小改法：`#dialog[data-panel=town]{background-size:1374px 1145px}` 让底图与标签同尺度，或把 pin 放进按图比例定位的容器。

### [P2] 地图上的邻居标签对比度低于 AA
- 证据：像素采样的背景中值 Arthur(197,131,91)、Theo(192,137,99)、Nora(202,142,97)、June(178,158,104)；配色 `game-type.css:73` `#4a3a24`、`:76` 选中 `#8c3d18` → 对比度 2.42 / 3.64 / 3.93 / 4.15（16px 文字 AA 需 4.5）。文字只有 9px 光晕，无底色遮挡纹理。
- 最小改法：`#dialog[data-panel=town] .town-pin{color:#33240f}`，`:76` 选中色改 `#6f2a0d`。

### [P3] June Alder 落在菜畦上，不是建筑
- 证据：84%/19% 处在 `shots/state-1-default.png` 里是四棵果树 + 菜畦；其余三人都在屋顶。`src/app.mjs:771-773` 注释称名字写在“他们工作的建筑”上。
- 最小改法：`src/app.mjs:775` 中 june 的 84/19 落在无建筑的菜畦矩形内，需移到她的店铺屋顶；若菜畦即其工作场所，则改 `src/app.mjs:771-773` 的注释措辞。

### [P3] 关闭 × 的右上笔划被 18px 圆角切掉
- 证据：字形 ink box x1279–1304 / y75–100，圆角圆心 (1287,88) r=18，右上端点距圆心 21.4px 被裁；`shots/cmp-asis.png` 与 `shots/cmp-radius0.png`（强制 `border-radius:0`）对比，后者笔划完整。`game-type.css:176`。
- 最小改法：`#dialog-header .close{right:0;top:0}`（实测该位移后字形右上端点距圆心 15.3px，在 r=18 内侧）。

### [P3] 报错 toast 压在面板底边上
- 证据：`literary.css:9` `#toast{position:fixed;z-index:2100;bottom:16px}`；面板打开时实测 toast rect (545,906)–(1055,984)，面板底 930 → 24px 盖住 Calendar 末行。`shots/state-6-toast.png`。相关：`src/app.mjs:59` `if(!message||panel&&!error)return`，面板打开时普通提示被静默丢弃。
- 最小改法：`body:has(#dialog[data-panel]) #toast{top:12px;bottom:auto}`。

## 已实测通过（不列为缺陷）
圆角无直角压边：`#dialog[data-panel=town]` border-radius 18px、overflow hidden、border 0，`.town-map-layer` display:none 且 rect 0×0，面板内无子层绘制矩形（见 `shots/town-corner-tl.png` 等）；地图满铺：dialog 1010×860，cover 后绘制 1032×860（左右各裁 11px，上下 0）；页签 20px `#4a3a24` 实测对比 5.87–8.6、副标题 18px 6.31、标题 29px 9.18，均通过；Escape 关闭、8 状态零报错。
