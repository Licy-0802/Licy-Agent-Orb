<div align="center">
  <img src="assets/orb-states/idle.svg" width="112" alt="Licy Agent Orb">
  <h1>Licy Agent Orb</h1>
  <p>为 AI Agent 注入生动反馈的 54 态程序化 SVG 动态角色。</p>
  <p><a href="https://licy-0802.github.io/Licy-Agent-Orb/">在线动效图鉴</a> · <a href="README.en.md">English</a> · <a href="LICENSE">GPL-3.0</a></p>
</div>

从 [Licy Obsidian Prism](https://github.com/Licy-0802/obsidian-prism) 的 Borealis 动态角色独立拆分，零运行时依赖，无构建要求。支持原地无损缩放、SVG 属性写入去重、离屏自动暂停、主题跟随、可选 Web Component `<licy-agent-orb>` 以及 TypeScript 类型定义。

## 实时图鉴

![Licy Agent Orb 54 状态实时图鉴](assets/preview.png)

- 全部 54 种状态，按五类浏览和搜索。
- 32 / 48 / 96 px 实时尺寸对照（`setSize` 原地复用 SVG 节点，不中断动画相位）。
- 视线跟随、点击反馈、进度控制、工作流演示、暂停与减少动态效果。
- 浅色/深色背景（同步 `orb.setTheme`）；离开视口自动暂停。

## 快速接入

### 1. 原生 `<script>`（无构建）

```html
<div id="agent-orb"></div>
<script src="./src/orb-states.js"></script>
<script src="./src/orb-engine.js"></script>
<script src="./src/agent-orb.js"></script>
<script>
  const orb = new LicyAgentOrb(document.querySelector("#agent-orb"), {
    size: 48,
    state: "idle",
    label: "AI assistant",
    theme: "auto",              // 'light' | 'dark' | 'auto'
    pointerTarget: document.querySelector("#composer"), // 可选：更大视线跟随区域
    onStateChange: (next, prev) => console.log(prev, "->", next),
  });
  orb.setState("thinking");
  orb.setState("streaming");
  orb.setState("finished");
  // 组件卸载时调用：orb.destroy();
</script>
```

### 2. ESM / CommonJS（SSR 安全）

```js
import { LicyAgentOrb, ORB_STATES, isValidState } from "licy-agent-orb";
// 也可使用 require("./src/agent-orb.js")；React/Vue 请在客户端挂载后构造，卸载时 destroy()
```

### 3. Web Component `<licy-agent-orb>`

```html
<licy-agent-orb state="thinking" size="64" theme="auto" label="Agent status"></licy-agent-orb>
<script src="./src/orb-states.js"></script>
<script src="./src/orb-engine.js"></script>
<script src="./src/agent-orb.js"></script>
<script src="./src/element.js"></script>
```

## API 速查

| API | 用途 |
| --- | --- |
| `LicyAgentOrb.STATES` | 全部 54 个支持的状态 ID |
| `LicyAgentOrb.isValidState(name)` | 校验字符串是否为合法状态 |
| `LicyAgentOrb.getInstance(host)` | 获取挂载在指定元素上的实例 |
| `setState(name, { restart?: true })` | 切换或重播状态 |
| `setProgress(0..1 \| null)` | 设置定量进度或切换回未知进度旋转 |
| `setSize(px)` | 原地无损缩放（最小 16px，不重建 SVG DOM、不丢失相位） |
| `setCompact(bool \| null)` | 手动覆盖紧凑眼形模式，`null` 时按 `< 48px` 自动切换 |
| `setTheme('light' \| 'dark' \| 'auto')` | 切换浅/深色阴影与进度轨道（默认保持奶油陶土主体） |
| `setLabel(string \| null)` | 更新或移除无障碍 `aria-label` |
| `setPaused(bool)` | 暂停或恢复 |
| `setReducedMotion(bool \| null)` | 手动减少动效，`null` 跟随系统 |
| `setFollowPointer(bool)` / `setPointerTarget(el)` | 控制视线跟随与监听区域 |
| `poke()` / `snapshot()` / `destroy()` | 点击弹性反馈 / 状态快照 / 卸载清理 |

可选构造参数：`replaceExisting`（设为 `true` 时重复挂载同一容器会自动销毁旧实例）、`palette`（可选 `{ ringTrack, ringArc, shadow, halo }` 覆写进度环/光晕/阴影色，默认不改原版配色）、`onStateChange`。

## 状态一览

### 生命周期（18）

| 预览 | 状态 | 示例 |
|---|---|---|
| <img src="assets/orb-states/idle.svg" width="36" alt=""> | **待机** `idle` | 柔和呼吸与轻微环顾，随时响应鼠标视线。 |
| <img src="assets/orb-states/ready.svg" width="36" alt=""> | **就绪** `ready` | 文字已输入，等待发送。 |
| <img src="assets/orb-states/listening.svg" width="36" alt=""> | **聆听** `listening` | 略微前倾睁大双眼，伴随柔和外圈声波光晕。 |
| <img src="assets/orb-states/thinking.svg" width="36" alt=""> | **思考** `thinking` | 圆球收拢为三颗柔和起伏的奶油陶土圆点。 |
| <img src="assets/orb-states/streaming.svg" width="36" alt=""> | **输出中** `streaming` | 双眼轻快跳动，像一边说话一边有节奏点头。 |
| <img src="assets/orb-states/searching.svg" width="36" alt=""> | **搜索中** `searching` | 平滑变形为温暖雷达环，扇形光束持续扫掠。 |
| <img src="assets/orb-states/reading.svg" width="36" alt=""> | **阅读中** `reading` | 眼神逐行从左向右扫描，读完换行回跳。 |
| <img src="assets/orb-states/working.svg" width="36" alt=""> | **工作中** `working` | 微微俯身稳定推进，目光专注在前方节奏上。 |
| <img src="assets/orb-states/coding.svg" width="36" alt=""> | **写代码** `coding` | 轻快敲击微弹跳，双眼在上下两块区域间来回核对。 |
| <img src="assets/orb-states/running.svg" width="36" alt=""> | **运行中** `running` | 身体前倾高速奔跑节奏，身侧划出动感流线。 |
| <img src="assets/orb-states/computing.svg" width="36" alt=""> | **计算中** `computing` | 眼神细密精准微扫，外周闪烁算力节拍圆点。 |
| <img src="assets/orb-states/controlling.svg" width="36" alt=""> | **控制中** `controlling` | 顺滑 8 字形环视轨迹，像正在精准操控光标。 |
| <img src="assets/orb-states/waiting.svg" width="36" alt=""> | **等待** `waiting` | 缩小为核心圆球，三颗小行星沿倾斜轨道缓缓环绕。 |
| <img src="assets/orb-states/blocked.svg" width="36" alt=""> | **受阻** `blocked` | 双眼变成柔和 × 标记并轻摇头，久置可自动转入困倦。 |
| <img src="assets/orb-states/finished.svg" width="36" alt=""> | **完成** `finished` | 轻快跃起弯出笑眼并绽放暖色星粒，随后回落待机。 |
| <img src="assets/orb-states/failed.svg" width="36" alt=""> | **失败** `failed` | 先快速左右摇头，再垂下眼帘轻轻低落。 |
| <img src="assets/orb-states/sleeping.svg" width="36" alt=""> | **睡眠** `sleeping` | 安静闭合双眼深呼吸，缓缓飘起小 z Z。 |
| <img src="assets/orb-states/waking.svg" width="36" alt=""> | **苏醒** `waking` | 从闭眼伸懒腰拉长身体，缓缓睁开明亮双眼。 |

### 表情反应（17）

| 预览 | 状态 | 示例 |
|---|---|---|
| <img src="assets/orb-states/happy.svg" width="36" alt=""> | **开心** `happy` | 弯弯笑眼配淡淡腮红，身体柔和轻晃。 |
| <img src="assets/orb-states/excited.svg" width="36" alt=""> | **兴奋** `excited` | 高频开心轻跳，眼里闪烁星光。 |
| <img src="assets/orb-states/laughing.svg" width="36" alt=""> | **大笑** `laughing` | 眯紧笑眼连续轻抖后仰，笑到前俯后合。 |
| <img src="assets/orb-states/proud.svg" width="36" alt=""> | **得意** `proud` | 微微昂首眯眼一笑，散发自信光晕。 |
| <img src="assets/orb-states/curious.svg" width="36" alt=""> | **好奇** `curious` | 歪头睁大小不一的双眼，凑近打量屏幕。 |
| <img src="assets/orb-states/playful.svg" width="36" alt=""> | **调皮** `playful` | 眨巴一只眼俏皮歪头，左右轻轻蹦跶。 |
| <img src="assets/orb-states/shy.svg" width="36" alt=""> | **害羞** `shy` | 缩一缩身体往右下躲闪，脸颊泛起明显红晕。 |
| <img src="assets/orb-states/surprised.svg" width="36" alt=""> | **惊讶** `surprised` | 猛地缩身一弹，双眼睁成两颗小圆豆。 |
| <img src="assets/orb-states/suspicious.svg" width="36" alt=""> | **怀疑** `suspicious` | 上下眼睑压成细缝，目光缓慢左右斜睨。 |
| <img src="assets/orb-states/angry.svg" width="36" alt=""> | **生气** `angry` | 压低眉眼向内斜压，色温转暖红微微震颤。 |
| <img src="assets/orb-states/confused.svg" width="36" alt=""> | **困惑** `confused` | 一大一小眼睛歪头打转，头顶浮出柔和问号。 |
| <img src="assets/orb-states/sad.svg" width="36" alt=""> | **难过** `sad` | 低头垂眼微微缩小，色温转为柔和哑暖。 |
| <img src="assets/orb-states/drowsy.svg" width="36" alt=""> | **困倦** `drowsy` | 半垂眼皮缓缓点瞌睡，偶尔猛然回神。 |
| <img src="assets/orb-states/bored.svg" width="36" alt=""> | **无聊** `bored` | 双眼半眯漫无目的地左右晃悠叹气。 |
| <img src="assets/orb-states/scared.svg" width="36" alt=""> | **害怕** `scared` | 紧缩身体向后躲闪，瞳孔微微发颤。 |
| <img src="assets/orb-states/celebrate.svg" width="36" alt=""> | **庆祝** `celebrate` | 欢乐左右弹跳并喷洒暖金星屑，满眼闪闪发光。 |
| <img src="assets/orb-states/approving.svg" width="36" alt=""> | **认可** `approving` | 温和点头两下确认收到，随即轻柔回正。 |

### 变形装饰（13）

| 预览 | 状态 | 示例 |
|---|---|---|
| <img src="assets/orb-states/orbit.svg" width="36" alt=""> | **环绕** `orbit` | 三维倾角星环轨道，三颗光珠前后穿梭遮挡。 |
| <img src="assets/orb-states/radar.svg" width="36" alt=""> | **雷达扫描** `radar` | 同心波纹扩散配合匀速扇形扫描指针。 |
| <img src="assets/orb-states/progress.svg" width="36" alt=""> | **进度** `progress` | 球体周围呈现定量暖橙进度圆弧，支持 0–100% 实控。 |
| <img src="assets/orb-states/spawning.svg" width="36" alt=""> | **生成** `spawning` | 从微粒由小到大弹性绽放成型，带柔光涟漪。 |
| <img src="assets/orb-states/loading.svg" width="36" alt=""> | **加载** `loading` | 核心球轻柔呼吸，外围旋转光滑暖橙弧段。 |
| <img src="assets/orb-states/dictating.svg" width="36" alt=""> | **听写** `dictating` | 变形为五根圆润律动的暖橙音频波形条。 |
| <img src="assets/orb-states/sending.svg" width="36" alt=""> | **发送** `sending` | 蓄力微压后向上轻盈弹飞，伴随上升尾迹箭头。 |
| <img src="assets/orb-states/receiving.svg" width="36" alt=""> | **接收** `receiving` | 上方轻落并微压缓冲，像稳稳接住一条新消息。 |
| <img src="assets/orb-states/uploading.svg" width="36" alt=""> | **上传** `uploading` | 持续轻盈托举，外围逐级升起柔和传输波弧。 |
| <img src="assets/orb-states/writing.svg" width="36" alt=""> | **书写** `writing` | 圆润笔尖节奏左右轻摆，身旁画出连绵波纹墨迹。 |
| <img src="assets/orb-states/alerting.svg" width="36" alt=""> | **警告** `alerting` | 柔和 <= 1.2Hz 警示光环扩展，双眼清醒注视。 |
| <img src="assets/orb-states/bouncing.svg" width="36" alt=""> | **弹跳** `bouncing` | 真实落地压扁拉伸弹性循环，地面投影同步缩放。 |
| <img src="assets/orb-states/powering-down.svg" width="36" alt=""> | **关闭** `powering-down` | 缓缓闭眼收暗，缩成一颗安静休眠的小光点。 |

### 产品（3）

| 预览 | 状态 | 示例 |
|---|---|---|
| <img src="assets/orb-states/humming.svg" width="36" alt=""> | **哼唱** `humming` | 闭眼惬意轻摇，身旁缓缓飘出温润小音符。 |
| <img src="assets/orb-states/notifying.svg" width="36" alt=""> | **通知** `notifying` | 轻巧一弹唤醒目光，外侧扩出两道温柔提醒涟漪。 |
| <img src="assets/orb-states/dragging.svg" width="36" alt=""> | **拖拽** `dragging` | 带惯性滞后的漂浮摆动，模拟被拎起移动的手感。 |

### 品牌与展示（3）

| 预览 | 状态 | 示例 |
|---|---|---|
| <img src="assets/orb-states/logo.svg" width="36" alt=""> | **OP 棱镜标志** `logo` | 原创 Borealis × OP 棱镜切面徽记，在奶油陶土球面上流转极光高光。 |
| <img src="assets/orb-states/showcase.svg" width="36" alt=""> | **Borealis 巡礼** `showcase` | 连续串演待机 → 好奇 → 开心 → 思考 → 庆祝 → 得意，展现弹簧衔接。 |
| <img src="assets/orb-states/turntable.svg" width="36" alt=""> | **360° 旋转展示** `turntable` | 双眼沿球面完整绕转 360°，自然贴合地平线裁切消失再重现。 |

## 本地运行与验证

```bash
npm test              # Node 单测（54 态、ESM/SSR、原地缩放、属性缓存、生命周期）
npm run test:browser  # Headless Chrome 冒烟测试（图鉴 + 示例页面）
```

静态预览：`python3 -m http.server 18747 --bind 127.0.0.1`

- 54 态实时图鉴：http://127.0.0.1:18747/
- 输入框视线跟随示例：http://127.0.0.1:18747/examples/vanilla-esm.html
- Web Component 示例：http://127.0.0.1:18747/examples/web-component.html

## 灵感来源与致谢

感谢 [ArvinYin1 / GrokBot Animation Anatomy](https://github.com/ArvinYin1/grokbot-animation-anatomy)。其 53 态目录、交互图鉴和动画机制研究启发了 Borealis / Licy Agent Orb 的设计。我们沿用了状态分类思路，新增了 `ready`，并使用 OP 中自有的参数化 SVG 球体、眼形、弹簧和状态采样实现。项目不包含其 Grok App 提取的动画配方 JSON，也不使用 Grok 的官方角色素材。

## 许可

GPL-3.0-only，保留原 OP 仓库的许可和署名；详见 [第三方与来源说明](THIRD_PARTY_NOTICES.md)。本项目不是任何商业 AI 服务的官方角色或插件。
