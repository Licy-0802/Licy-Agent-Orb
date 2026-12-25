# Licy Agent Orb

[Live gallery](https://licy-0802.github.io/Licy-Agent-Orb/) · [中文](README.md) · [License](LICENSE)

A dependency-free procedural SVG avatar extracted from the Borealis orb in [Licy Obsidian Prism](https://github.com/Licy-0802/obsidian-prism). The 54 production animation states and geometry are preserved. The standalone wrapper adds host lifecycle handling, viewport-aware pausing and reduced-motion support.

![Live gallery](assets/preview.png)

## Usage

Copy the three runtime scripts into your project and include in this order:

```html
<div id="orb"></div>
<script src="./src/orb-states.js"></script>
<script src="./src/orb-engine.js"></script>
<script src="./src/agent-orb.js"></script>
<script>
  const orb = new LicyAgentOrb(document.querySelector('#orb'), {
    size: 96, state: 'idle', label: 'Agent status'
  });
  orb.setState('thinking');
  // On actual response completion: orb.setState('finished');
  // On unmount: orb.destroy();
</script>
```

Use `LicyAgentOrb.STATES` for state IDs. Instance methods: `setState(name, {restart: true})`, `setProgress(number|null)`, `setSize(px)`, `setPaused(boolean)`, `setReducedMotion(boolean|null)`, `setFollowPointer(boolean)`, `poke()`, `snapshot()`, and `destroy()`. The application owns the state; the engine does not claim a task has completed on its own. The demo's automatic return is presentation-only.

Open `index.html` to explore every state, compare sizes, try progress and pointer controls, and switch backgrounds. No build step is needed. `npm test` runs the dependency-free Node tests. The detailed state catalogue is in the Chinese README.

## Inspiration and acknowledgements

Thanks to [ArvinYin1 / GrokBot Animation Anatomy](https://github.com/ArvinYin1/grokbot-animation-anatomy): its 53-state catalogue, interactive gallery and research into procedural animation inspired Borealis / Licy Agent Orb. Our version follows the state taxonomy, adds `ready`, and uses the procedural SVG geometry, eye shapes, spring and state samples developed in the OP fork. No extracted Grok animation recipe JSON or official Grok avatar assets are bundled.

## License

GPL-3.0-only, preserving the source repository's license and attribution. See [provenance](THIRD_PARTY_NOTICES.md). This is not an official character or product of any commercial AI provider.
