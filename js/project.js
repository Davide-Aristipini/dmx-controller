// The browser and the optional MCP process share the same patch rules.
const DMXProject = (() => {
    const widths = Object.freeze({ 'par-led': 7, 'par-rgb': 7, par: 8, 'moving-head': 21 });
    const palettes = [
        { name: 'Aurora', colors: ['#39e9ca', '#399cff', '#8e62ff', '#ed7fff'] },
        { name: 'Tramonto', colors: ['#ff5257', '#ff8b38', '#ffcf80', '#fa587f'] },
        { name: 'Oceano', colors: ['#346dff', '#33c4ff', '#49f3e5', '#3288ff'] },
    ];

    function check(ok, message) {
        if (!ok) throw new Error(message);
    }

    function slots(fixtures) {
        const used = Array(512).fill(null);
        for (const f of fixtures) {
            check(f && typeof f.type === 'string' && Object.hasOwn(widths, f.type) && f.channels === widths[f.type],
                'Tipo o numero di canali non valido.');
            const start = f.startChannel;
            check(Number.isInteger(start) && start >= 1 && start + f.channels - 1 <= 512,
                'Indirizzi fuori dall’universo DMX (1–512).');
            for (let i = start - 1; i < start - 1 + f.channels; i++) {
                check(used[i] === null, `Sovrapposizione sul canale ${i + 1}.`);
                used[i] = f;
            }
        }
        return used;
    }

    function nextAddress(fixtures, width) {
        const used = slots(fixtures);
        let run = 0;
        for (let i = 0; i < used.length; i++) {
            run = used[i] ? 0 : run + 1;
            if (run === width) return i + 2 - width;
        }
        return null;
    }

    function name(value) {
        check(typeof value === 'string' && value.trim() && value.length <= 120 &&
            !/[<>"\u0000-\u001f]/.test(value), 'Nome vuoto, troppo lungo o con caratteri non validi.');
        return value.trim();
    }

    function values(data, width) {
        check(Array.isArray(data) && data.length === width &&
            data.every(v => Number.isInteger(v) && v >= 0 && v <= 255), 'Valori DMX non validi.');
        return data.slice();
    }

    function validate(project) {
        check(project && project.version === '1.0' && Array.isArray(project.fixtures) &&
            Array.isArray(project.scenes), 'Progetto DMX non valido. Formato richiesto: 1.0.');
        slots(project.fixtures);
        const byId = new Map();
        const fixtures = project.fixtures.map(f => {
            check(Number.isSafeInteger(f.id) && f.id > 0 && !byId.has(f.id), 'ID fixture non valido o duplicato.');
            const fixture = { id: f.id, name: name(f.name), type: f.type, startChannel: f.startChannel,
                channels: f.channels, values: values(f.values, f.channels), color: 'rgb(0,0,0)' };
            byId.set(f.id, fixture);
            return fixture;
        });
        const ids = new Set();
        const scenes = project.scenes.map(scene => {
            check(Number.isSafeInteger(scene?.id) && scene.id > 0 && !ids.has(scene.id) &&
                Array.isArray(scene.fixtures), 'Scena non valida o duplicata.');
            ids.add(scene.id);
            const seen = new Set();
            const snapshots = scene.fixtures.map(snapshot => {
                const f = byId.get(snapshot.id);
                check(f && !seen.has(f.id), 'La scena contiene una fixture assente o duplicata.');
                seen.add(f.id);
                return { ...f, values: values(snapshot.values, f.channels) };
            });
            const timestamp = new Date(scene.timestamp ?? Date.now()).toISOString();
            return { id: scene.id, name: name(scene.name), fixtures: snapshots, timestamp };
        });
        const stage = project.stageFixtures ?? [];
        check(Array.isArray(stage), 'Posizioni del palco non valide.');
        const stageFixtures = stage.map(({ fixture, x, y }) => {
            check(byId.has(fixture.id) && Number.isFinite(x) && Number.isFinite(y),
                'Posizione senza fixture o coordinate non valide.');
            return { fixture: byId.get(fixture.id), x, y };
        });
        const sceneKeyBindings = {};
        for (const [key, id] of Object.entries(project.sceneKeyBindings ?? {})) {
            check(/^[a-z]$/.test(key) && !'bfs'.includes(key) && ids.has(id), 'Scorciatoia non valida.');
            sceneKeyBindings[key] = id;
        }
        return { version: '1.0', fixtures, scenes, stageFixtures, sceneKeyBindings };
    }

    function plan(count = 6, start = 1, dimmer = 70) {
        check(Number.isInteger(count) && count >= 2 && count <= 12, 'Scegli da 2 a 12 PAR LED.');
        check(Number.isInteger(dimmer) && dimmer >= 0 && dimmer <= 100, 'Intensità non valida.');
        check(Number.isInteger(start), 'Indirizzo iniziale non valido.');
        const fixtures = Array.from({ length: count }, (_, i) => ({
            id: i + 1, type: 'par-led', channels: 7, name: `PAR ${String(i + 1).padStart(2, '0')}`,
            startChannel: start + 7 * i, values: Array(7).fill(0),
        }));
        const scenes = palettes.map(({ name, colors }, index) => ({
            id: index + 1, name,
            fixtures: fixtures.map((f, i) => {
                const color = colors[Math.min(i, count - i - 1) % colors.length];
                const rgb = color.slice(1).match(/../g).map(hex => parseInt(hex, 16));
                return { id: f.id, values: [Math.round(dimmer * 255 / 100), ...rgb, 0, 0, 0] };
            }),
        }));
        return validate({ version: '1.0', fixtures, scenes,
            stageFixtures: fixtures.map((fixture, i) => ({ fixture, x: (i + 1) * 840 / (count + 1), y: 180 })),
            sceneKeyBindings: { q: 1, w: 2, e: 3 } });
    }

    return { widths, palettes, slots, nextAddress, name, validate, plan };
})();

if (typeof module !== 'undefined') module.exports = DMXProject;
