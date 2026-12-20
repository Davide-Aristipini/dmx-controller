# Codex CLI and Claude Code

The optional MCP server runs over stdio on your development computer. Both tools compute results in memory. No serial port, browser session, microphone, API token or lighting hardware is needed.

## Register a client

Clone this repository, install Node.js 22+ and run `npm ci --omit=dev` in its root. Choose the command for your client. The absolute path lets the client start the server from another folder.

**Bash / Zsh**

```sh
codex mcp add dmx -- node "$PWD/tools/mcp.mjs"
claude mcp add --transport stdio dmx -- node "$PWD/tools/mcp.mjs"
```

**PowerShell**

```powershell
codex mcp add dmx -- node "$PWD\tools\mcp.mjs"
claude mcp add --transport stdio dmx -- node "$PWD\tools\mcp.mjs"
```

Check `codex mcp list` or `claude mcp list` and start a fresh session. Use `codex mcp remove dmx` or `claude mcp remove dmx` to remove a registration. Run `npm test` for a local MCP round trip.

## Plan a show

> Call `plan_par_show` with count 6, start 17 and dimmer 60. Save only its returned JSON as `rehearsal.json` and summarize the addresses.

The tool returns a project in format `1.0`: six 7-channel PAR LED fixtures on channels 17–58, stage positions, three scenes and shortcuts. The client can save the returned text with your permission. Import the file through **Scene → Carica Progetto** while disconnected. Review the mapping and intensity before recalling a scene.

## Find a gap

> Call `check_dmx_patch` with `fixtures` equal to `[{"type":"moving-head","startChannel":1},{"type":"par-led","startChannel":32}]` and `nextType` equal to `par`. Explain the result.

The first free eight-channel range starts at **22**. Valid types are `moving-head` (21), `par` (8), `par-led` (7) and `par-rgb` (7). Collisions and out-of-range addresses return an error. When no contiguous block fits, `firstAvailable` is `null`.
