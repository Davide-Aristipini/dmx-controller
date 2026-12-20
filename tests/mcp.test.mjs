import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import P from '../js/project.js';

test('MCP returns an importable show and checks patches without a serial port', async t => {
    const client = new Client({ name: 'dmx-test', version: '1' });
    t.after(() => client.close());
    await client.connect(new StdioClientTransport({
        command: process.execPath,
        args: [fileURLToPath(new URL('../tools/mcp.mjs', import.meta.url))],
    }));
    const { tools } = await client.listTools();
    assert.equal(tools.length, 2);
    assert.ok(tools.every(tool => tool.annotations.readOnlyHint && !tool.annotations.openWorldHint));
    const call = (name, args) => client.callTool({ name, arguments: args });
    const result = await call('plan_par_show', { count: 6, start: 17, dimmer: 60 });
    const show = P.validate(JSON.parse(result.content[0].text));
    assert.equal(show.scenes[1].fixtures[0].values[0], 153);
    assert.equal(show.fixtures[0].startChannel, 17);
    const fixtures = [{ type: 'moving-head', startChannel: 1 }];
    const valid = await call('check_dmx_patch', { fixtures, nextType: 'par' });
    assert.deepEqual(JSON.parse(valid.content[0].text), { free: 491, firstAvailable: 22 });
    const conflict = await call('check_dmx_patch', { fixtures: fixtures.concat(fixtures), nextType: 'par' });
    assert.ok(conflict.isError);
});
