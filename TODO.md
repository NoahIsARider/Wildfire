# Wildfire · 待办清单

维护规则。每一项做完都要在下面留证据，规则测试、实机截图、资产来源三样之一，不接受“改好了”三个字。
号码不重排，完成的原地打勾并写证据，新发现的追加到对应分区末尾。

## A. Noah 当面指出的缺陷（最高优先）

- [x] A1 面板边框方形切割。根因是面板的纸面来自 `border-image` 的中间切片，`fill` 把中片按矩形拉伸，于是圆角框里出现一块方纸。改成 36 像素切片加 12 像素边框，中片取自卡片内部，方形接缝消失，标题完整落在框内。证据：`getComputedStyle` 量到 border 12px、border-image-slice 36 fill、背景图 paper.png，实机截图对照。图片仍然不许塞进框里，这条继续作为验收红线。
- [x] A2 **城镇地图**改成史版平面图并铺满面板，名字写在地图上（`assets/v3/arrival/town-map.png`）。仍待：页签与副标题在图上偏淡，名字坐标需微调。
- [x] A3 **开启页面重做**。开场画按实机截图的平涂墨线重绘（`art-source/v3/opening-flat-v2.png`），资产加载完后进入真正的主菜单，标题 Wildfire 加副题，三个入口 Continue the season / Begin a new story / Settings / Keeper’s guide，底部一行地点与日期，菜单期间游戏时钟冻结。证据：`scripts/review-startup.mjs` 新增三项检查，标题屏出现、时钟不跑、回车进入，全部通过。
- [ ] A4 美术必须按锚点生成，锚点是 `documentation/art-reference/approved-ink-pixel.png` 与 `documentation/concepts/*`，不是那张平铺街景。
- [x] A5 文字与边框。加了测量脚本按 padding box 比对文字宽度，kitchen 与 lobby 均为零溢出；顶栏与场景按钮的内边距提到 24px 与 22px，因为按钮图自带内框线。

## B. HANDOFF 里的 P1

- [x] B1 厨房与外墙比例复查。`scripts/review-proportions.mjs` 全部通过，lobby 四项家具与人物身高比在区间内，34 个文学目的地门洞按各自校准值，实测输出 35 条 PASS。
- [x] B2 九个室内逐个复查。`scripts/review-interiors.mjs` 十个场景全部出图且无断言失败，厨房操作台宽高比与人物比例相符，无悬空植株，无办公室家具。截图在 `review/interiors-repaired/`。
- [ ] B3 城镇生活深化，不能只是一个对话框菜单
- [ ] B4 季节对经营的实际影响（已做，证据：`tests/seasons.test.mjs` 7 条，冬夜 $2 实扣）
- [ ] B5 持续性人物关系，从整数加两个选项变成角色弧线

## C. 审计里的结构性缺口

- [ ] C1 六个年度节庆（已做，证据：`tests/festivals.test.mjs` 7 条，实机跑到第 69 天触发）
- [ ] C2 十二个扩建（客翼 107–110、餐厅、欧洲咖啡馆、宴会厅、工坊、录音室、花园套房、车库接送、山区别馆）目前全是数据，没有购买入口
- [ ] C3 六十八个“选择专属实践操作”没有运行时导入，`practice-rules.mjs` 仍是 rules-only
- [ ] C4 钓鱼、摄影、自然史收藏缺失。**种植已做**：三个香草床加一处莓丛可以播种、逐日浇水、成熟收割，四季限制，冬季拒绝播种；`tests/garden.test.mjs` 5 条通过，面板在花园按 E 打开。
- [ ] C5 音频是浏览器合成正弦音，没有配乐
- [ ] C6 Maplewood 城镇步行图（现在是菜单，没有可走的地面）
- [ ] C7 图书馆选读、餐厅有限供餐、社区厨房共用桌

## D. 交付与文档

- [ ] D1 README 的实机截图与文学背景说明保持最新
- [ ] D2 打包 Windows 版并实机跑一遍，确认玩家看到的就是当前代码
- [ ] D3 每次交付前跑一遍独立 agent 审核

## 已完成

- [x] 室内摆件迁移回归，`tests/interior-layouts.test.mjs:50` 通过（303 → 317 全绿）
- [x] 上一轮 33 个未提交改动整理提交，`7cc7f27`
- [x] 季节系统，`src/seasons.mjs`，7 条测试
- [x] 六个年度节庆，`src/festivals.mjs`，7 条测试，Calendar 页签
- [x] 生图管线支持参考图，`scripts/generate-art-web.mjs` 的 `reference` 字段
- [x] 开场画重绘，锚点 `approved-ink-pixel.png`，`assets/v3/arrival/opening.png`
