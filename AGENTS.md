# AGENTS.md

This repository contains portable **Agent Skills** (`SKILL.md` format) compatible with **OpenAI Codex / ChatGPT**, **Antigravity**, **Claude Code**, **Cursor**, and any agent supporting the open Agent Skills specification.

## Available Skills

Before starting work on any matching domain, read the corresponding `SKILL.md` (and any referenced files in its `references/` directory):

| Skill | Path | When to Use |
| :--- | :--- | :--- |
| **`frontend-craft`** | `.agents/skills/frontend-craft/SKILL.md` | Designing, styling, building, or refining web UIs, dashboards, or landing pages (zero AI slop, deliberate typography, cursor-tracking spotlight borders, tactile interactions, keyboard-first ergonomics). |
| **`3d-craft`** | `.agents/skills/3d-craft/SKILL.md` | Building, optimizing, or rendering interactive 3D web scenes, WebGL, Three.js, shaders, PBR materials, damped cameras, or spatial UIs. |
| **`photoreal-3d-gamedev`** | `.agents/skills/photoreal-3d-gamedev/SKILL.md` | Production-grade photorealistic 3D look-development, scene critique (Blender/Cycles/AgX, Unreal, Unity, Godot, Three.js), lighting, materials, atmosphere, water, foliage, characters, VFX, audio, and frame budgets. |
| **`concept-to-3d-walkthrough`** | `.agents/skills/concept-to-3d-walkthrough/SKILL.md` | Turning AI concept art into photorealistic, walkable 3D experiences (Three.js 60 FPS web walkthroughs & Cycles-baked PBR Roblox Studio environments) via Depth Anything V2, Blender Cycles baking, and GLB pipelines. |
| **`clay`** | `.agents/skills/clay/SKILL.md` | Generating 3D model assets and scene pipelines through code (Tripo, Meshy, Hunyuan3D, Rodin, TRELLIS.2, Blender Python, OpenSCAD, Three.js/R3F, 3DGS, USD/OpenPBR, 3MF validation). |
| **`web-artifacts-builder`** | `.agents/skills/web-artifacts-builder/SKILL.md` | Creating elaborate multi-component React + Tailwind CSS + shadcn/ui HTML artifacts bundled into a single standalone HTML file. |

## Usage Rules for Agents

1. **Progressive Disclosure**: Read the skill's `SKILL.md` first, then load files under `references/` or `scripts/` only when relevant to the active task.
2. **ChatGPT / Single-File Environments**: If your environment cannot traverse nested directories (e.g., ChatGPT Projects or Custom GPTs), use the flattened single-file bundles under `chatgpt/<skill-name>.md`.
3. **Strict Execution**: Follow all anti-slop rules, verification checklists, and performance budgets defined inside each loaded skill.
