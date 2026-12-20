# Working on DMX Pro

Keep the browser app usable from `file://`. Runtime scripts use classic JavaScript; the offline MCP tool imports the same `js/project.js` rules. Never request a real serial port or microphone for automated tests. Use the fake port in `tests/console.spec.mjs`.

Run `npm ci`, `npm test`, `npm run build` and `npm run test:integration` before submitting changes. Check regenerated `css/utilities.css`. For offline planning with Codex CLI or Claude Code see [docs/ASSISTANTS.md](docs/ASSISTANTS.md).
