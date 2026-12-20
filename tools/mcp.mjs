import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import DMXProject from '../js/project.js';

const server = new McpServer({ name: 'dmx-offline-planner', version: '0.2.0' });
const annotations = { readOnlyHint: true, destructiveHint: false, openWorldHint: false };
const json = data => ({ content: [{ type: 'text', text: JSON.stringify(data) }] });
server.registerTool('plan_par_show', {
    description: 'Build an importable DMX Pro project for 7-channel PAR LED fixtures. Starts dark, with three static scenes. No hardware access or file writes.',
    annotations,
    inputSchema: {
        count: z.number().int().min(2).max(12),
        start: z.number().int().min(1).max(512),
        dimmer: z.number().int().min(0).max(100).describe('Scene intensity in percent'),
    },
}, async ({ count, start, dimmer }) => json(DMXProject.plan(count, start, dimmer)));

server.registerTool('check_dmx_patch', {
    description: 'Check one universe for overlaps, report free channels and find a gap for another fixture.',
    annotations,
    inputSchema: {
        fixtures: z.array(z.object({
            type: z.enum(Object.keys(DMXProject.widths)),
            startChannel: z.number().int().min(1).max(512),
        })).max(73),
        nextType: z.enum(Object.keys(DMXProject.widths)),
    },
}, async ({ fixtures, nextType }) => {
    const patch = fixtures.map(f => ({ ...f, channels: DMXProject.widths[f.type] }));
    return json({
        free: DMXProject.slots(patch).filter(f => !f).length,
        firstAvailable: DMXProject.nextAddress(patch, DMXProject.widths[nextType]),
    });
});
await server.connect(new StdioServerTransport());
