# 加载页 / 标题屏 终审（1600×1000）

只读审查，未修改 `src/`、`*.css`、`index.html`。全部数字来自实测：`PORT=5302 node scripts/serve.mjs` + Playwright（chromium-1255, viewport 1600×1000, `--no-proxy-server`）。原始数据在 `review/audits/raw-*.json`，脚本在 `review/audits/loading-*.mjs`。

## 一、已量测通过（不是缺陷，供对照）

| 项 | 实测 |
|---|---|
| 标题 / 状态 / 百分比左对齐 | `#loading .loading-plate h2` left=**96.00**、`.loading-plate p` left=**96.00**、`#loading-count` left=**96.00**、`.loading-track` left=**96.00**；三者 `text-align:left` → 同一左基线，通过 |
| 四个按钮文字是否溢出 padding box | 逐个 `scrollWidth vs clientWidth`：Begin a new story **306/306**、Settings **306/306**、Keeper's guide **306/306**、Continue the season **329.17/329**；文字实宽 218.2 / 100.0 / 173.5 / 245.2，左右留白各 42.0 → **不溢出**，通过 |
| 1600×1000 出界/裁切 | plate/title/sub/menu/foot 全部在 0..1600 × 0..1000 内；menu bottom **710.8**（4 按钮时），foot 920→950；唯一出界元素是 `.opening-art`（-7.24..1606.16 / -3.85..1004.52），来自 38s `opening-push` 推镜，被 `#opening{overflow:hidden}` 裁掉 → 属设计 |
| 存档后重开显示 Continue | 写入 `a-hotel-for-strangers.save.v1`（day 9 / money 7777）→ 重开：`#opening-continue` 可见、`document.activeElement` 即该按钮、329×73、点击后 day=9 money=7777 全保留 → 通过 |
| Enter 与点击都能进入 | Enter 进入 ✓；点 Continue 进入 ✓；进入后 `#loading` `display:none`、rect **0×0**、`elementFromPoint(800,500)` = 世界里的 `object`（未拦截点击）→ 层级干净，只是未从 DOM 移除 |
| 百分比与真实解码进度 | 真实解码用 `HTMLImageElement.prototype.decode` 钩子计数：全程 **177** 次解码成功，与重建的队列 12 interface + 37 ground + 128 critical = **177** 完全相等；100% 那一刻解码数=177（见 P2-4 的例外：前 27% 偏低） |

## 二、缺陷清单

### [P1] 400 kbps 下「Warming the house」整段冻结，2 分半内百分比一次都没出现
- 证据：`app.mjs:697`（`loadTotal` 为 0 时只写 `'Warming the house'`）+ `app.mjs:702-710`（manifest/字体之后才 `loadTotal=...`）。CDP `Network.emulateNetworkConditions` 400 kbps / 400 ms，连续 230.3 s 采样：`#loading-count` 文字始终 `"Warming the house"`，`#loading .loading-track i` 宽度始终 **0**，状态行始终 `"Opening the guest book…"`。`raw-400kbps-trace.json`：121.2 s 时 `assets/manifest.json`（**1,401,769 B**）一条完成记录都没有，而窗口已经完成 47 个资源、其中 10 张是 `app.mjs:670` 里 `renderWorld()` 立刻拉的场景图（counter.png 114 KB 用时 67.2 s、fern.png 107 KB 64.8 s、diningtable.png 108 KB 53.4 s、sagewall.png 176 KB 51.8 s、chair.png 134 KB 40.5 s）；manifest 被这些图压在队尾。
- 最小改法：`src/app.mjs:702` 把 manifest 搬到 `renderWorld()`（670 行）之前 fetch，或在 `index.html:8` 旁加 `<link rel="preload" as="fetch" href="/assets/manifest.json" crossorigin>`，并让 697 行在 `loadTotal` 为 0 时写一个不确定态（比如 `Math.floor(performance.now()/500)%2? 'Warming the house…' : 'Warming the house'`）。
- 未验证：不节流的真实公网带宽下的等待时长；dist/Electron 下 manifest 是否走本地缓存。

### [P1] 慢网下加载页背景图只画出顶部一条，屏幕 4/5 是纯色
- 证据：`shots/16-loading-400kbps-30s.png`（400 kbps，30 s）。`#loading .loading-art` 是 **2,858,305 B** 的 PNG（`index.html:38` 同时又是 `index.html:8` 的 preload），流式解码只画到 y≈345/1000，其下全是 `#loading{background-color:#11232c}`（`game-type.css:56`）。玩家看到「一条撕裂的画 + 一大块深色」，不是「暖着的房子」。
- 最小改法：`game-type.css:101` 给 `#loading .loading-art` 加 `opacity:0`，在 `loadeddata` 后才 `opacity:1`（或换成 ≤60 KB 的 LQIP 版本，`object-fit:cover` 保留）。
- 未验证：packaged Electron（file://）不会出现此态。

### [P1] 标题屏没有初始焦点，Tab 连续 8 次全部落在标题板下面的世界家具上
- 证据：`app.mjs:678` 的 `$('.opening-button')?.focus()` 在无存档时选中的是 DOM 里第一个 `.opening-button`，即 `display:none` 的 `#opening-continue`（`app.mjs:677`），focus 失败 → `document.activeElement` 实测为 **BODY**。随后连按 Tab 8 次，落点依次是 Stone hearth(205,116)、Family bookcase(58,161)、Family bookcase(410,161)、Persian hearth rug(109,500)、Cream reading chair(134,371/333,371/134,544/333,544)，`#opening.contains(activeElement)` 全部 **false** —— 焦点环 `rgb(237,182,94)` 画在不透明标题板底下，键盘用户要穿过整个 `#game` 的几十个控件才够得到菜单（实拍 `shots/07-opening-first-tab.png`）。
- 最小改法：`src/app.mjs:678` 改选可见按钮 `$('#opening-continue').hidden ? $('[data-action="opening-new"]') : $('#opening-continue')`；再给 `game-type.css:119` 那条规则旁补 `body:has(#opening:not([hidden])) #game{visibility:hidden}`（`:has` 本文件 120 行已在用），把标题板下面的世界从 Tab 序列里摘掉。
- 未验证：屏幕阅读器下的朗读顺序。

### [P2] 百分比到 100% 时进度条只有 8.0%，且同一帧整层撤掉，玩家永远看不到条走满
- 证据：`game-type.css:110` 的 `transition:width .5s ease-out` 每次 tick 都重启动画，而真实 tick 间隔约 2.5 ms（177 次 tick 落在 450 ms 内）。不节流实测（`raw-dense.json`）：`#loading-count`=100% 的同一时刻（t=643 ms）`#loading .loading-track i` 计算宽度 **27.1 px / 340 px = 8.0%**；`app.mjs:749` 紧接着 `$('#loading').hidden=ready`，0.5 s 过渡被切断。解限 12 Mbps 下同样三点却是 25%→**81.8 px(24.1%)**、50%→**158.1 px(46.5%)**、81%→**260.6 px(76.6%)** —— 说明条宽不是百分比的函数，而是 tick 频率的函数，越快越崩。截图 `shots/14-loading-throttled-final.png` 拍到 100% 时整层已消失。
- 最小改法：`game-type.css:110` 把 `transition:width .5s ease-out` 改为 `transition:width .12s linear`；`src/app.mjs:749` 在 `hidden=true` 前 `await new Promise(r=>setTimeout(r,260))`。
- 未验证：—

### [P2] 进度条的填充是开场画的一块固定裁切，看起来像贴在画上的方块，不像量表
- 证据：`game-type.css:111-112`：`background-image:url('/assets/v3/arrival/opening.png');background-size:724px auto;background-position:-298px -131px` —— 宽度变化只揭示同一块画。`shots/12-loading-throttled-half.png`（50%）里填充区是一片落叶 + 半扇窗 + 路面的硬边矩形，与周围画面明度不同，右缘是垂直硬切，读起来像渲染错位。
- 最小改法：`game-type.css:110` 给 `#loading .loading-track i` 换成纯色/渐变（如 `background:linear-gradient(180deg,#e9c07a,#b9803c)`）并去掉 `filter`。
- 未验证：—

### [P2] 进度条轨道 1 px、20% 透明，几乎看不见，空槽没有形状
- 证据：`game-type.css:109` 实测 `border-bottom:1px solid rgba(201,168,106,0.2)`，`background-color:rgba(0,0,0,0)`。`shots/01-loading-first.png` 与 `shots/16-loading-400kbps-30s.png` 里 0% 状态只有一条几乎不可辨的细线，玩家看不出「还有多长」。
- 最小改法：`game-type.css:109` 把 `border-bottom:1px solid #c9a86a33` 改成 `background:#0006;border:1px solid #c9a86a59`。
- 未验证：—

### [P2] 从标题屏点「Begin a new story」再退回（Keep this story / Esc），不回标题屏，直接落进正在走时的存档
- 证据：`app.mjs:488` 先 `beginStory()`（把 `#opening` 隐藏、`opened=true`）再 `show('newgame')`。实测：点 `[data-action="opening-new"]` → `#opening.hidden=true`、弹窗标题「A different beginning」；再点「Keep this story」或 Esc → `#opening.hidden` 仍 **true**、`#modal-layer` 关闭，`hotel.snapshot().minutes` 由 **980 → 981.42**（2.5 s 内），时钟已在跑。截图 `shots/21-after-backing-out-of-newgame.png`。
- 最小改法：`src/app.mjs:488` 改为先 `show('newgame')`，只有确认新档时才 `beginStory()`。
- 未验证：真正「Start a new hotel」后回标题屏的路径。

### [P2] 前 0–27% 的百分比比真实解码进度慢 3.5–4.0 个百分点
- 证据：`app.mjs:710` 把 `loadDone=0` 重算，但 `app.mjs:670` 的 `renderWorld()` 已经解完 7 张。`raw-dense.json` 逐帧对齐：显示 0% 时已解码 **7/177=4.0%**；显示 27% 时已解码 **54/177=30.5%**（偏差 -3.5），0→27% 区间平均偏差 **-3.7 点**，超出 ±2 容差；28% 之后偏差回到 ±0.5。不是「假进度」，是「少算已完成的活」。
- 最小改法：`src/app.mjs:710` 把 `loadDone=0` 改成 `loadDone=已完成的置备数`（或先 `await` 一次 `preparedTasks` 再清点）。
- 未验证：不同设备上 `renderWorld()` 首帧解图数会变。

### [P3] 12 张 UI 位图在启动时被重复下载 1–3 次，全站在加载页的字节预算里
- 证据：不节流抓 request，重复 PNG 共 **158 个、13.58 MB**；`/assets/v3/ui-kit/status.png` **4×**、`paper.png` 4×、`button.png` 4×、`darkslot.png` 4×、`slot.png` 3×、`event.png` 3×、`notice.png` 3×，家具图普遍 2×。根因是 `app.mjs:711-717` 用 blob 准备、`app.mjs:733` 又用原始路径 `prepareRaster()` 一遍。加载页在 100% 时共等 **217 个 PNG / 56.7 MB**。
- 最小改法：`src/app.mjs:709` 从 `criticalList` 里剔除 `interfaceList` 的 12 个路径（`criticalList=[...new Set(criticalList)]` 不够，要按已置备的 source 过滤）。
- 未验证：dist/Electron 下若给 PNG 发 `Cache-Control:immutable`，重复请求可能命中磁盘缓存而不产生流量。

### [P3] Continue 按钮比另外三个宽 23 px，左缘对齐但右缘参差
- 证据：实测 `Continue the season` **329.17×73**，`Begin a new story` / `Settings` / `Keeper's guide` 均 **306×73**（`game-type.css:128` 的 `min-width:306px` + `padding:23px 42px`，文字 245.2 px 撑开）。`shots/17-opening-with-save.png`。
- 最小改法：`game-type.css:128` 把 `min-width:306px` 改为 `width:340px;box-sizing:border-box;text-align:left`。
- 未验证：—

### [P3] 按钮文字左缘正好压在按钮图左侧金铆钉上
- 证据：`textLeftGap` = `padL` = **42.0**，文字起点 x=154.0；按钮图左侧金铆钉中心约 x≈138（`shots/06-opening-static.png` 目测，非 DOM 量测）。四个按钮文字都紧贴铆钉，「Settings」右侧却空了 164 px。
- 最小改法：`game-type.css:128` 把 `padding:23px 42px` 改为 `padding:23px 58px`。
- 未验证：铆钉坐标是截图目测，未做像素采样。

### [P3] 加载层只 `hidden` 不移除，100% 文本与 2.86 MB 的 `<img>` 一直留在 DOM
- 证据：进入游戏后 `#loading` `inDom:true`、`hidden:true`、`display:none`、rect **0×0**、`#loading-count` 仍为 `"100%"`、`imgInDom:true`；`elementFromPoint(800,500)` = 世界里的 `object`，不拦点击。观感无影响，仅是常驻节点。
- 最小改法：`src/app.mjs:749` `$('#loading').hidden=ready` 后追加 `if(ready)$('#loading').remove()`（注意 `#startup-retry` 的 retry 路径不再需要它）。
- 未验证：`#loading` 是否被其它模块（如 `artCacheReady` 提示）再次引用 —— 删前需 grep 确认。

## 三、截图
`review/audits/shots/`：`01-loading-first.png`（不节流首帧）、`10-loading-throttled-early.png`、`11-loading-throttled-quart.png`(25%)、`12-loading-throttled-half.png`(50%)、`13-loading-throttled-late.png`(81%)、`14-loading-throttled-final.png`(100%)、`06-opening-static.png` + `15-opening-static-throttled.png`（标题屏静态）、`16-loading-400kbps-30s.png`、`17-opening-with-save.png`、`18-opening-settings.png`、`19-opening-guide.png`、`20-opening-newstory.png`、`21-after-backing-out-of-newgame.png`、`07-opening-first-tab.png`、`08-after-enter.png`。
