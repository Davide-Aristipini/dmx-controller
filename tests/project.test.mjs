import assert from 'node:assert/strict';
import test from 'node:test';
import P from '../js/project.js';

test('all supported PAR layouts fit up to channel 512 and begin dark', () => {
    for (let count = 2; count <= 12; count++) {
        const first = 513 - 7 * count;
        const project = P.plan(count, first, 100);
        assert.equal(P.slots(project.fixtures)[511].id, count);
        assert.ok(project.fixtures.every(f => f.values.every(v => v === 0)));
        assert.ok(project.scenes.every(s => s.fixtures.every(f =>
            f.values[0] === 255 && f.values.slice(4).every(v => v === 0))));
        assert.throws(() => P.plan(count, first + 1), /512/);
    }
});

test('first fit uses an earlier gap even when fixture addresses are out of order', () => {
    const fixtures = P.plan(4).fixtures;
    assert.equal(P.nextAddress([fixtures[3], fixtures[0]], 8), 8);
    assert.equal(P.nextAddress([fixtures[3], fixtures[0]], 21), 29);
    assert.equal(P.nextAddress(fixtures, 500), null);
});

test('project import reconciles stage references and keeps independent scene snapshots', () => {
    const original = P.plan();
    const copy = P.validate(JSON.parse(JSON.stringify(original)));
    assert.equal(copy.stageFixtures[1].fixture, copy.fixtures[1]);
    copy.fixtures[1].values[1] = 4;
    assert.notEqual(copy.scenes[0].fixtures[1].values[1], 4);
    assert.deepEqual(copy.sceneKeyBindings, { q: 1, w: 2, e: 3 });
});

test('rejects invalid addresses, values, names, references and reserved keys', () => {
    for (const change of [
        p => p.fixtures[1].startChannel = 7,
        p => p.fixtures[0].startChannel = 0.5,
        p => p.fixtures[0].id = p.fixtures[1].id,
        p => p.fixtures[0].values[0] = 256,
        p => p.scenes[0].fixtures[0].values = [-1],
        p => p.scenes[0].name = '<b>untrusted</b>',
        p => p.stageFixtures[0].fixture = { id: 100 },
        p => p.sceneKeyBindings.b = 1,
        p => p.sceneKeyBindings.q = 10,
    ]) {
        const project = P.plan();
        change(project);
        assert.throws(() => P.validate(project));
    }
});
