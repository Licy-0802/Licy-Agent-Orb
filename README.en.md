# Licy Agent Orb

[Live gallery](https://licy-0802.github.io/Licy-Agent-Orb/) · [中文](README.md) · [License](LICENSE)

A dependency-free 54-state procedural SVG avatar extracted from the Borealis orb in [Licy Obsidian Prism](https://github.com/Licy-0802/obsidian-prism). Includes in-place resizing without DOM rebuilds, attribute write deduplication, offscreen auto-pausing, light/dark/auto theme adaptation, an optional `<licy-agent-orb>` Custom Element, and TypeScript definitions.

![Live gallery](assets/preview.png)

## Quick start

### Plain `<script>` (no build)

```html
<div id="orb"></div>
<script src="./src/orb-states.js"></script>
<script src="./src/orb-engine.js"></script>
<script src="./src/agent-orb.js"></script>
<script>
  const orb = new LicyAgentOrb(document.querySelector("#orb"), {
    size: 48,
    state: "idle",
    label: "Agent status",
    theme: "auto",
    pointerTarget: document.querySelector("#composer"), // optional wider gaze area
    onStateChange: (next, prev) => console.log(prev, "->", next),
  });
  orb.setState("thinking");
  orb.setState("finished");
  // On unmount: orb.destroy();
</script>
```

### ESM / CommonJS (SSR-safe)

```js
import { LicyAgentOrb, ORB_STATES, isValidState } from "licy-agent-orb";
// Or require("./src/agent-orb.js"). Instantiate on client mount and call destroy() on unmount.
```

### Web Component

```html
<licy-agent-orb state="thinking" size="64" theme="auto" label="Agent status"></licy-agent-orb>
<script src="./src/orb-states.js"></script>
<script src="./src/orb-engine.js"></script>
<script src="./src/agent-orb.js"></script>
<script src="./src/element.js"></script>
```

## API

- Static: `LicyAgentOrb.STATES`, `LicyAgentOrb.isValidState(name)`, `LicyAgentOrb.getInstance(host)`.
- Instance: `setState(name, { restart?: true })`, `setProgress(number | null)`, `setSize(px)` (in-place SVG resize), `setCompact(boolean | null)`, `setTheme('light' | 'dark' | 'auto')`, `setLabel(string | null)`, `setPaused(boolean)`, `setReducedMotion(boolean | null)`, `setFollowPointer(boolean)`, `setPointerTarget(el)`, `poke()`, `snapshot()`, and `destroy()`.
- Optional constructor flags: `replaceExisting`, `palette` (`{ ringTrack, ringArc, shadow, halo }`), `onStateChange`.

## Verify locally

```bash
npm test              # Node unit tests (54 states, ESM/SSR, resize, caching, lifecycle)
npm run test:browser  # Headless Chrome smoke tests (gallery + examples)
```

Or serve statically with `python3 -m http.server 18747 --bind 127.0.0.1` and open `/`, `/examples/vanilla-esm.html`, and `/examples/web-component.html`. The full 54-state table is in the Chinese README.

## Inspiration and acknowledgements

Thanks to [ArvinYin1 / GrokBot Animation Anatomy](https://github.com/ArvinYin1/grokbot-animation-anatomy): its 53-state catalogue, interactive gallery and research into procedural animation inspired Borealis / Licy Agent Orb. Our version follows the state taxonomy, adds `ready`, and uses the procedural SVG geometry, eye shapes, spring and state samples developed in the OP fork. No extracted Grok animation recipe JSON or official Grok avatar assets are bundled.

## License

GPL-3.0-only, preserving the source repository's license and attribution. See [provenance](THIRD_PARTY_NOTICES.md). This is not an official character or product of any commercial AI provider.
