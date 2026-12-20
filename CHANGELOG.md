# Changelog

## 0.2.0 — 2026-12-21

### Added

- Offline patch planner with a 512-channel map, adjustable intensity, 2–12 PAR LED fixtures and three static palettes.
- **Scarica JSON** exports a portable project. **Usa progetto** asks before replacing the current show. The generated fixtures begin dark.
- Optional local MCP tools for Codex CLI and Claude Code: `plan_par_show` and `check_dmx_patch`.
- Offline ZIP with compiled utility CSS, release checksums and CI on Node.js 22 and 24. Chromium tests use a simulated Web Serial port.

### Changed

- New fixtures use the first available address range. Project import checks profiles, collisions, channel values and scene references before updating the show.
- Disconnect and stop effects before importing. Save the current show first. Existing exports keep the `1.0` project format; invalid and overlapping patches must be corrected before import.
- Removed runtime dependencies on remote fonts and Tailwind's CDN.

### Fixed

- Stage updates after reload, PAR RGB previews, duplicate render loops, scene editor save and shortcut handling.
- Skip overlapping writes on slow adapters and release the stream lock when disconnecting. The final blackout is a best-effort software operation.
