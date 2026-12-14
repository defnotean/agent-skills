---
name: frontend-craft
description: Principles, architecture, and execution standards for elite frontend engineering and design craft. Use when designing, styling, building, or refining user interfaces to eliminate "AI slop" and achieve the visual polish, tactile micro-interactions, deliberate typography, and system-level coherence seen in world-class products like Linear, Stripe, Vercel, and Raycast.
---

# Frontend Craft & Design Engineering Standard

A comprehensive engineering runbook for creating high-craft, professional web interfaces that avoid the predictable, generic statistical tropes of AI-generated frontends ("AI Slop").

---

## 1. The Anti-Slop Directive (Zero-Tolerance Clichés)

AI-generated frontends almost always regress to the statistical median of the web. To achieve elite design engineering, the following tropes are **strictly prohibited**:

| AI Slop Trope | Why It Fails | Elite Alternative |
| :--- | :--- | :--- |
| **Purple/Cyan Gradient Text** (`from-purple-500 to-indigo-500 bg-clip-text`) | Overused, cheap aesthetic indicating lack of brand identity. | High-contrast monochrome typography with directional light or single-hue high-intent accenting. |
| **Indiscriminate Centering** (`flex-col items-center text-center`) | Lazy compositional rhythm; ignores natural F-shaped reading patterns. | Asymmetric editorial layouts, left-aligned structured content, anchored action columns. |
| **Floating Blurred Neon Blobs** (`blur-3xl opacity-30`) | Pointless decorative noise that obscures content and has no lighting logic. | Cursor-following spotlight border reflections (`--mouse-x`, `--mouse-y`) and subtle technical grid meshes. |
| **The "Three-Card Grid"** | Three identical boxes with an emoji in a rounded square and 2 lines of lorem ipsum. | Asymmetric Bento grids where every card is an **interactive micro-tool** (live terminal, fiber topology, token matrix). |
| **Hollow Buzzwords** ("delve", "unlock potential", "seamless synergy") | Generic marketing filler that explains nothing about how the product works. | Concrete technical copy: exact metrics, architecture explanations, interactive REPLs, and real workflows. |
| **Janky `hover:scale-105` Bounces** | Gimmicky transforms without spring physics or tactile active resistance. | Hairline illumination under cursor, tactile `:active { transform: scale(0.985); }` depression, spring transitions. |

---

## 2. The 8 Pillars of Elite Design Engineering

### Pillar 1: Deliberate Typography System
- **Pairing**: Contrast a high-personality geometric/grotesque display face (`Plus Jakarta Sans`, `Geist`, or `Instrument Sans`) with a razor-sharp monospace for telemetry, metrics, and code (`JetBrains Mono`, `Geist Mono`).
- **Headings**: Apply negative letter-spacing (`tracking-tight` / `-0.02em` to `-0.04em`) to display headers for optical density.
- **Widow Control**: Always apply `text-wrap: balance` to headlines and `text-wrap: pretty` to body text.
- **Numbers**: Always apply `font-variant-numeric: tabular-nums` (`tabular-nums`) to metrics, counters, timers, and tables so numbers do not jump during updates.

### Pillar 2: Cursor-Tracking Spotlight Materiality (Linear/Vercel Style)
- **Border Illumination**: Track cursor coordinates on cards with JavaScript (`--mouse-x`, `--mouse-y`) and render a dynamic radial highlight through a masked pseudo-element:
  ```css
  .card::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    padding: 1px;
    background: radial-gradient(400px circle at var(--mouse-x, -500px) var(--mouse-y, -500px), rgba(255,255,255,0.25), transparent 40%);
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;
    pointer-events: none;
  }
  ```
- **Base Surfaces**: Never use pure flat black (`#000000`). Layer carbon neutrals (`#09090b` base, `#121215` card, `#18181c` popover).

### Pillar 3: Living Interactive Infrastructure
- Don't just display marketing text; build functioning simulators:
  - **Interactive REPL/Terminal**: Realistic command processing (`aura status`, `aura deploy`, `aura benchmark`) with history, streaming outputs, and autocomplete.
  - **Global Topology Mesh**: Interactive HTML5 Canvas or SVG visualizing global edge PoPs with animated fiber packet streams and selectable nodes.
  - **Attention & Token Matrix**: Visualizing token decode probabilities and spec-execution verification markers.

### Pillar 4: Tactile Micro-Interactions & Audio Polish
- **Active State**: Physical button depression with immediate resistance (`transform: scale(0.975);`).
- **Fluid Segmented Controls**: Sliding pill indicator using CSS transforms/spring easing rather than abrupt background jumps.
- **Polyphonic Web Audio**: Realistic acoustic feedback using synthetic Web Audio oscillators (snappy percussive clicks on buttons, soft harmonic chimes on execution, muted ticks on tabs).

### Pillar 5: Command-First Ergonomics
- Provide keyboard shortcuts for power users:
  - `Cmd+K` / `Ctrl+K` for global command palette
  - `?` for keyboard cheat sheet overlay
  - Tab navigation through all actionable controls
  - Monospace keyboard pill badges (`<kbd>⌘K</kbd>`)

### Pillar 6: Real-Time Dynamic Telemetry
- 60 FPS request frequency sparklines rendered via HTML5 Canvas.
- Live jitter counters, throughput metrics, and simulated latency shifts.

### Pillar 7: Palette Customization & Semantic Contrast
- Semantic signaling: Emerald for operational status, Amber for simulated faults/warnings, Sky for primary interaction focus.
- Runtime accent theme switching allowing users to evaluate contrast across Obsidian Emerald, Cyber Sky, Solar Amber, and Titanium Violet.

### Pillar 8: Zero-Dependency Performance & Resilience
- Hand-crafted CSS, vanilla JavaScript, and semantic HTML with zero framework overhead.
- Instant 60 FPS render performance, 0ms input lag, zero Cumulative Layout Shift (CLS).
