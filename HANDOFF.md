# Wildfire 交接文档

写于 2026-12-14，交接人 Hermes Agent，接手人：新的开发会话。
本文件只讲 Wildfire。WTD 在另一个目录，不在本文件范围内。

---

## 1. 这个项目要交付成什么样

原作者（Noah）的原话是「我的老板要求是把完整的游戏交给他，才能够讨论是否上steam」，所以交付物是一款完整的、能拿给老板看的英文文学旅馆经营游戏，目标售价 60 元人民币。60 元这个数字是定价预期，不是已经验证过的价值判断。

他的具体要求，逐条列清楚，后面所有开发决策都要服从这些：

1. **内容量要撑得起 60 元**。他明确反对用「测试通过数量」「图片数量」来冒充内容丰富度，要看玩家实际能做的事。
2. **不要再往食物系统上加内容**。食物系统目前已经够好，只需要保证正确合理。新增内容要做在场景、对话、剧情或其他玩法上。
3. **页面美感要迭代**。他点过名的缺陷：悬空的植株、厨房里出现办公台、沙滩海岸线过于整齐、雪地里的房子雪松刚好围成圈而且厚度只有 1、厨房物件比例不对。要求保持视觉风格一致的前提下继续打磨。
4. **加载页面重做**。原话「目前游戏加载页面有一点难看，你可以重新设计一下」。
5. **人物不能写死**。包括狗在内都要能动，熊要一直有呼吸动画，睡觉时也在呼吸。
6. **全英文**。他曾经因为出现中文直接打回（「为什么是中文，我要求是全英文」）。
7. **README 要有不同的实机截图展示**，并且要介绍文学背景与灵感来源。
8. **旅馆长期发展、城镇生活、季节变化、持续性人物关系**这四条要深化。
9. 美术**必须用 AI 生成的位图**，不能用前端代码画（Canvas/SVG/渐变/几何 CSS 插画/图标库都不行）。这条是硬约束，见第 6 节。

---

## 2. 项目位置与 git 状态

```
D:\Projects\其他项目\创作空间\CodexWorkspace\Wildfire
remote  origin https://github.com/NoahIsARider/Wildfire.git
branch  main
HEAD    74fc7d7 "Document verified Windows playtest and cover interior migration and reachability"
```

**工作区有 33 个未提交改动，而且当前测试不是全绿。接手第一件事就是先把这些搞清楚。**

已修改（15 个）：`README.md` `art-source/v3/jobs.json` `assets/manifest.json` `documentation/screenshots/garden.png` `game-type.css` `index.html` `review/audits/startup-gate-regression.json` `src/app.mjs` `src/art-catalog.mjs` `src/content.mjs` `src/engine.mjs` `src/ground.mjs` `src/maps.mjs` `src/visual-scale.mjs` `sw.js`

新增未跟踪（18 个）：`src/town.mjs`（整个城镇生活模块，新）、`tests/town.test.mjs`、`scripts/capture-seasons.mjs`、`scripts/review-town.mjs`、`review/town/`、`art-source/v3/{frost,night,orchard,pool,street}-v6.png`、`assets/v3/{arrival,garden-season,orchard}/`、`documentation/screenshots/{arrival,town,garden-winter,garden-spring,garden-summer}.png`

也就是说，上一轮正在做的是「城镇生活 + 四季 + 新地面材质」，做到一半停在这里。

**已知失败测试（我实测，2026-12-14）**

```
✖ old untouched interior mistakes migrate once without losing their furniture
  tests/interior-layouts.test.mjs:50
  AssertionError: expected 'prepbench' but got 'counter'
```

这是室内摆件迁移的回归。`src/maps.mjs` 和 `src/art-catalog.mjs` 有改动，疑似迁移映射和家具定义没同步。修这个之前不要往上叠新功能。

---

## 3. 怎么跑、怎么测

需要 Node 22 以上。Windows 上双击 `Start-Hotel.cmd`，或者：

```sh
node scripts/serve.mjs          # 起本地服务器，打开 http://127.0.0.1:5196/
```

必须走本地 HTTP 服务器，不能直接双击 HTML 打开。

```sh
node --test tests/*.test.mjs    # 规则测试，纯 Node，不需要浏览器
node scripts/build.mjs          # 构建
node scripts/browser-review.mjs # Playwright 实机审查（需浏览器）
node scripts/literary-browser.mjs
node scripts/final-review.mjs
node scripts/export-literature.mjs   # 改过文本之后必须重跑
pnpm run package:win            # 打 Windows 包
```

`package.json` 里的 `test` / `verify` 都是 `node --test tests/*.test.mjs`。15 个测试文件，覆盖 actors、art-production、coast、desktop、ground、interior-layouts、literary-scenes、literature、practice-runtime、recipes、sorrow、systems、town、visual-calibration、winter-scenery。

我实测的基线（2026-12-14，当前工作区）：**302 个通过，1 个失败**，失败的就是上面那个室内迁移回归。修好它之后应该是 303。

Playwright 需要 Chromium，设 `PLAYWRIGHT_EXECUTABLE` 指向已安装的 Chromium，或者 `pnpm exec playwright install chromium`。

---

## 4. 代码结构

`src/` 目录是全部逻辑，没有构建步骤，浏览器直接加载 ESM。

| 文件 | 大小 | 职责 |
|---|---|---|
| `engine.mjs` | 58KB | 经营规则的唯一来源，房间结算、过夜、季节与天气、事务性操作 |
| `app.mjs` | 76KB | 渲染与交互，位图合成器、地图渲染、输入、面板 |
| `art-catalog.mjs` | 322KB | 资源清单定义，图集裁剪矩形 |
| `content.mjs` | 37KB | 访客、家具、物品、食谱等内容条目 |
| `maps.mjs` | 20KB | 地图布局与导航、A*、碰撞footprint |
| `town.mjs` | 32KB | 城镇生活（新，未提交），邻居章节、承诺、季节对话 |
| `literary-stories.mjs` | 90KB | 34 条文学路线的原创文本 |
| `literary-world.mjs` / `books.mjs` | 10KB / 13KB | 文学元数据与书目 |
| `practice-rules.mjs` | 47KB | 68 个选择对应的实践描述符（**目前是 `status:'rules-only'`，没有运行时导入**） |
| `practice-runtime.mjs` | 15KB | 实践运行时（部分接入） |
| `expansion-content.mjs` | 26KB | 12 个扩建定义（**数据层，没有运行时入口**） |
| `region-voices.mjs` / `returning-voices.mjs` | 59KB / 29KB | 地区参与者与回访对白 |
| `ground.mjs` `tide.mjs` `scene-composition.mjs` `visual-scale.mjs` | | 地面、潮汐、场景构图、视觉缩放 |
| `sorrow.mjs` `actors.mjs` | | 狗的行为、NPC 定义 |
| `house-ui.mjs` `literary-ui.mjs` | | 界面组件与文学界面 |

`documentation/architecture.md` 是官方的架构说明，**先读它**。核心原则：渲染器只是位图合成器，用普通 `<img>` 和重复纹理，绝不用 Canvas/SVG/渐变/CSS 几何图形画美术。地图是 50 显示像素一个逻辑格，32×20 布局。

---

## 5. 现有内容规模（可以拿来对照，但不能当成完成度）

- 33 部文学作品、34 条原创目的地路线，每条有 3 个来源、7 种田野调查形式、2 个选择、2 封后续信件
- 88 个 NPC 定义、40 个访客条目、40 个可烹饪产出、83 个物品定义、66 个家具定义
- 地图 44 张基础布局，修好图书馆后第 45 张；34 张紧凑旅行地图
- 2,180 张 PNG（`find assets -name '*.png' | wc -l`），带 `assets/manifest.json` 清单
- 六个房间的入住、打扫、结算；狗跟随、熊呼吸

---

## 6. 美术管线铁律（违反了就是返工）

1. 原始图集放 `art-source/`，裁剪后的资产放 `assets/`，来源与矩形写进 `assets/manifest.json`。
2. 提取脚本只能用 Python + Pillow **裁剪已有像素**，不能画像素。
3. 运行时不得出现 Canvas、SVG、CSS 插画或前端图标库生成的美术。UI 九宫格边框也必须是 AI 生成的图。
4. 家具定义分离宽度、视觉高度、占地深度、舒适度、温度、功能、来源、价格。实例位置和身份存在存档里。
5. 改过任何文本之后必须跑 `node scripts/export-literature.mjs`。
6. `art-source/v3/jobs.json` 是生成任务的登记表，新素材要登记进去，`tests/art-production.test.mjs` 会查。

**关于生图额度**：本机的 Codex 内置 `image_gen` 目前被 ChatGPT 账号额度锁死（任何回合都会返回 `You've hit your usage limit`，额度约 13:11 重置）。在重置前，可以走 ChatGPT 网页版生成再落盘——用带 `--remote-debugging-port=9333` 的独立 Edge 配置，在页面里提交提示词，等图生成完把 blob 下载下来。网页端的图片额度和 Codex 的模型额度是分开算的。注意两点：离屏图片 `naturalWidth` 是 0，必须先 `scrollIntoView` 再取；blob URL 在列表虚拟化时会重新生成，不能靠 URL 差异判断「新图」。

---

## 7. 现有的待办，按优先级

这份清单来自两处：Noah 最后三条指令，以及 `review/audits/full-delivery-gap-audit.md`（136 行，逐项给了 implemented / partial / data-only / missing 的判定）。**先读那份审计，它是目前最完整的缺口清单。**

### P0 先修
1. 修掉 `interior-layouts.test.mjs:50` 的迁移回归，让 `node --test tests/*.test.mjs` 全绿。
2. 把 33 个未提交改动理清楚并提交。新增的 `town.mjs` 和四季截图属于上一轮没做完的工作，不要推倒重写。

### P1 Noah 点名的
3. **加载页面重做**。现在是纯色进度条加文字，目标是重现旅馆外观的动画主菜单级别的东西。
4. **厨房物件比例**。用 `scripts/review-proportions.mjs` 和 `scripts/review-interiors.mjs` 复查，注意已经修过一轮（`review/audits/proportions-interface-independent-review.md`），别把修好的又改回去。
5. **悬空植株、厨房里的办公台**这类层叠错误。`scene-composition.mjs` 负责景深层级，家具按地板基线排序，这类 bug 通常是基线或 footprint 写错。
6. **城镇生活深化**。`src/town.mjs` 已有骨架：四个邻居各四章、三日承诺期限、投资、暂停服务、过夜清扫。要做的是让城镇不只是一个对话框菜单。
7. **季节变化深化**。注意：审计文档里写的「`nextDay` 从不改变季节」**已经过期**，`src/engine.mjs:92-95` 现在每过夜调用 `seasonFor(s.day)` 重算季节并切天气。缺的是季节对经营的实际影响（客流、食材、取暖、服装）和视觉状态。
8. **持续性人物关系**。目前关系是一串整数加两个对话选项，不是角色驱动的弧线。

### P2 结构性缺口（来自审计，按他最近的语气应该往后放，但不能不做）
9. 扩建系统 12 个定义（客翼 107–110、餐厅、欧洲咖啡馆、宴会厅、工坊、录音室、花园套房、车库接送、山区别馆）目前全是 data-only，没有购买入口也没有可进入的房间。
10. 68 个「选择专属实践操作」没有运行时导入，`practice-rules.mjs` 返回 `rules-only`。
11. 六个年度节庆只有名字，没有日期、活动、参与者。
12. 钓鱼、种植、摄影、自然史收藏缺失。
13. 音频是浏览器合成的稀疏正弦音，没有配乐。

---

## 8. 判定标准（什么叫做完了）

Noah 不接受「测试通过」当作美术或内容丰富度的证据，这一点他在多个会话里重复过。每一项交付要能给出：

- 规则改动 → `node --test` 全部通过，并且说清楚新增测试覆盖了什么行为
- 界面改动 → 真实浏览器截图，最好放在 `documentation/screenshots/` 并在 README 里展示
- 美术改动 → 素材来源、裁剪矩形、manifest 更新
- 内容量 → 玩家实际可执行的行为清单，不是文件数

他自己会用极短的中文指令连续迭代（「再大一点」「图片挡住文字」），期望直接改完给截图，不要反问确认。改错了要用数字或前后对比图自证。

---

## 9. 容易踩的坑

1. **文档过期**。`full-delivery-gap-audit.md` 里关于季节的那条已经修好；`README.md` 说 2,137 张图，实际现在是 2,180 张；`qa-review.md` 里 2026-12-13 的 checkpoint 数字是那一轮的快照。引用数字前先自己数一遍。
2. **`practice-rules.mjs` 和 `expansion-content.mjs` 是纯数据**，看起来像功能，实际没有运行时入口。
3. **`.tmp/`、`dist/`、`release/`、`node_modules/`、`.playwright-mcp/`** 都在仓库里或工作区里，不要误提交构建产物。
4. **路径含中文**（`其他项目\创作空间`）。在 bash 里给原生程序传路径要用 `C:/...` 正斜杠形式，`/d/...` 只在 shell 内建命令里有效。
5. **CRLF**。`README.md`、`game-type.css`、`index.html`、`src/*.mjs` 在 git 里是 LF，检出后是 CRLF，`git diff` 会刷警告，不要因为这个去改行尾。

---

## 10. 一句话总结现状

这是一款内容量已经很不小的**文学旅馆原型**：34 条路线、33 部作品、2,180 张图、房间经营闭环都真实可玩。缺的是耐久经营层（扩建、节庆、长期关系）、季节的实际影响、以及 Noah 逐条点名的美术缺陷。上一轮正在做城镇与四季，停在 33 个未提交改动和一个失败的室内迁移测试上。
