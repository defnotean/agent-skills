# Agent Skills Collection

Portable AI engineering skills in the open **Agent Skills (`SKILL.md` + `AGENTS.md`)** format, structured to work out of the box with **ChatGPT (Web, Projects, Custom GPTs, GitHub Connector)**, **OpenAI Codex (Web & CLI)**, **Google Antigravity**, **Claude Code**, and **Cursor**.

## Included Skills

| Skill | Description | Canonical Path | ChatGPT Single-File Bundle |
| :--- | :--- | :--- | :--- |
| **`frontend-craft`** | Elite frontend engineering & design craft (zero AI slop, Linear/Vercel polish) | [`.agents/skills/frontend-craft/SKILL.md`](.agents/skills/frontend-craft/SKILL.md) | [`chatgpt/frontend-craft.md`](chatgpt/frontend-craft.md) |
| **`3d-craft`** | 60 FPS cinematic Three.js, WebGL, GLSL shaders, and spatial UI | [`.agents/skills/3d-craft/SKILL.md`](.agents/skills/3d-craft/SKILL.md) | [`chatgpt/3d-craft.md`](chatgpt/3d-craft.md) |
| **`photoreal-3d-gamedev`** | Photorealistic 3D look-dev, render critique, and full-stack game dev | [`.agents/skills/photoreal-3d-gamedev/SKILL.md`](.agents/skills/photoreal-3d-gamedev/SKILL.md) | [`chatgpt/photoreal-3d-gamedev.md`](chatgpt/photoreal-3d-gamedev.md) |
| **`concept-to-3d-walkthrough`** | Concept art to walkable 3D worlds (Depth Anything V2, Cycles baking, Three.js / Roblox) | [`.agents/skills/concept-to-3d-walkthrough/SKILL.md`](.agents/skills/concept-to-3d-walkthrough/SKILL.md) | [`chatgpt/concept-to-3d-walkthrough.md`](chatgpt/concept-to-3d-walkthrough.md) |
| **`clay`** | Code-driven 3D asset generation & scene pipelines (Tripo, Meshy, Blender Python, OpenSCAD) | [`.agents/skills/clay/SKILL.md`](.agents/skills/clay/SKILL.md) | [`chatgpt/clay.md`](chatgpt/clay.md) |
| **`web-artifacts-builder`** | Multi-component React + Tailwind + shadcn/ui single-file HTML artifacts | [`.agents/skills/web-artifacts-builder/SKILL.md`](.agents/skills/web-artifacts-builder/SKILL.md) | [`chatgpt/web-artifacts-builder.md`](chatgpt/web-artifacts-builder.md) |

---

## How to Use with ChatGPT & OpenAI Codex

### Option 1: ChatGPT Projects or Custom GPT (Best for ChatGPT Web)
1. Open **ChatGPT** → create a new **Project** (or **Explore GPTs → Create**).
2. Upload the 6 consolidated `.md` files from [`chatgpt/`](chatgpt/) into **Project Files / Knowledge** (each file already merges `SKILL.md` + all of its `references/`).
3. Copy the system prompt from [`chatgpt/CUSTOM_GPT_INSTRUCTIONS.md`](chatgpt/CUSTOM_GPT_INSTRUCTIONS.md) into **Instructions**.

### Option 2: OpenAI Codex (ChatGPT Codex Web & Codex CLI)
* **Codex Web:** Connect this GitHub repository (`defnotean/agent-skills`) in Codex — it automatically reads `AGENTS.md` and discovers every skill in `.agents/skills/*/SKILL.md`.
* **Codex CLI / Universal Installer:** Install all skills into any project or globally with:
  ```bash
  npx skills add defnotean/agent-skills
  ```
  Or copy `.agents/skills/*` into `~/.codex/skills/` (or `<your-repo>/.agents/skills/`).

### Option 3: ChatGPT Web (Direct Repo / GitHub Connector)
* Enable the **GitHub Connector** in ChatGPT and attach `defnotean/agent-skills`, or paste any raw file URL from `chatgpt/<skill-name>.md` directly into a chat prompt.

---

## How to Use with Other Agents

* **Google Antigravity:** Copy `.agents/skills/*` into `~/.gemini/config/skills/` or run `npx skills add defnotean/agent-skills`.
* **Claude Code / Cursor:** Run `npx skills add defnotean/agent-skills` or copy `.agents/skills/*` into `.claude/skills/` or `.cursor/skills/`.
