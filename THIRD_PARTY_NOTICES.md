# Source and license

The procedural Borealis orb was introduced in Licy's fork of Obsidian Prism (https://github.com/Licy-0802/obsidian-prism), commits `c9668435`, `94103d49`, and `e4fb8a8a`. The standalone project preserves its original state catalogue and rendering geometry, and adds a framework-neutral lifecycle wrapper. The static SVG thumbnails are exports of that engine. The gallery shell and metadata are adapted from Licy's local companion gallery.

The parent repository is a fork of https://github.com/RMvdesi/obsidian-prism, distributed under GPL-3.0-only. This distribution retains GPL-3.0-only and the parent attribution. No extracted Grok animation recipe JSON, official Grok avatar artwork, credentials, or user conversation data are bundled. The engine's procedural shapes are generated with SVG primitives and mathematical curves.

This project is independent of any commercial AI provider. Names referenced in the integration examples are descriptive, not endorsements.

## Research inspiration

[GrokBot Animation Anatomy by ArvinYin1](https://github.com/ArvinYin1/grokbot-animation-anatomy) inspired the 53-state taxonomy and live demonstration gallery. Licy Agent Orb adds the OP-specific `ready` state. The reference repository describes its research and extracted engine/data as study material; the underlying design and data remain with their respective rights holders. This standalone project contains the separate OP procedural implementation, not that repository’s `grok-player.js` or `grok-recipes.json`. A comparative check found no shared nontrivial exact source lines between the two rendering implementations; this is not a comprehensive provenance or legal audit.
