function downloadProject(project, filename) {
    const url = URL.createObjectURL(new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function renderPatchPlanner(container, app) {
    container.innerHTML = `
        <section class="patch-planner" aria-label="Pianifica una patch DMX">
            <div class="patch-heading">
                <div><h2>Patch DMX</h2><p>Prepara una fila di PAR LED a 7 canali e tre scene statiche.</p></div>
                <span class="patch-badge">Anteprima offline</span>
            </div>
            <div class="patch-layout">
                <div class="patch-card patch-stage">
                    <div class="patch-stage-title"><span>PALCO / 01</span><strong id="look-name"></strong></div>
                    <div id="light-bar" aria-hidden="true"></div>
                    <div id="patch-looks" aria-label="Anteprima scena">
                      ${DMXProject.palettes.map(({ name, colors }, i) => `
                        <button data-look="${i}"><i style="background:linear-gradient(110deg,${colors.join(',')})"></i>${name}</button>
                      `).join('')}
                    </div>
                </div>
                <div class="patch-card patch-settings">
                    <h3>Configurazione</h3>
                    <label>Numero di PAR <output id="count-value" for="patch-count"></output>
                        <input id="patch-count" type="range" min="2" max="12" value="6">
                    </label>
                    <label>Canale iniziale
                        <input id="patch-start" type="number" min="1" max="512" value="1" required>
                    </label>
                    <label>Intensità scene <output id="level-value" for="patch-level"></output>
                        <input id="patch-level" type="range" min="0" max="100" value="70">
                    </label>
                    <div class="patch-actions">
                        <button id="patch-download">Scarica JSON</button>
                        <button id="patch-apply">Usa progetto</button>
                    </div>
                </div>
                <div class="patch-card universe">
                    <div class="patch-heading"><h3>Universo 01</h3><span id="patch-summary" aria-live="polite"></span></div>
                    <div id="patch-map" aria-hidden="true"></div>
                    <div id="patch-list"></div>
                </div>
            </div>
            <p class="patch-note">La simulazione è separata dall’uscita DMX. Per sostituire il progetto, disconnetti la porta e conferma. Le scene si attivano solo al richiamo.</p>
        </section>`;

    const get = id => container.querySelector(`#${id}`);
    const looks = [...container.querySelectorAll('[data-look]')];
    let active = 0;
    let project;
    function render() {
        const count = get('patch-count').valueAsNumber;
        const level = get('patch-level').valueAsNumber;
        get('count-value').value = count;
        get('level-value').value = `${level}%`;
        const summary = get('patch-summary');
        const map = get('patch-map');
        const list = get('patch-list');
        const bar = get('light-bar');
        map.replaceChildren();
        list.replaceChildren();
        bar.replaceChildren();
        looks.forEach((b, i) => b.setAttribute('aria-pressed', i === active));
        get('look-name').textContent = DMXProject.palettes[active].name;
        try {
            project = DMXProject.plan(count, get('patch-start').valueAsNumber, level);
        } catch (error) {
            project = null;
            summary.textContent = error.message;
        }
        summary.classList.toggle('invalid', !project);
        get('patch-download').disabled = get('patch-apply').disabled = !project;
        if (!project) return;
        const occupied = count * 7;
        summary.textContent = `${occupied} occupati  ·  ${512 - occupied} liberi`;
        const colors = new Map();
        project.scenes[active].fixtures.forEach(fixture => {
            const color = `rgb(${fixture.values.slice(1, 4).join(',')})`;
            colors.set(fixture.id, color);
            const light = document.createElement('div');
            light.style.setProperty('--beam', color);
            light.style.setProperty('--level', level / 100);
            bar.append(light);
            const item = document.createElement('span');
            item.style.setProperty('--beam', color);
            const first = fixture.startChannel;
            item.textContent = `${fixture.name}   ${first}–${first + 6}`;
            list.append(item);
        });
        DMXProject.slots(project.fixtures).forEach((fixture, index) => {
            const cell = document.createElement('i');
            cell.title = `Ch ${index + 1} · ${fixture?.name || 'Libero'}`;
            if (fixture) cell.style.backgroundColor = colors.get(fixture.id);
            map.append(cell);
        });
    }
    looks.forEach((button, i) => button.onclick = () => { active = i; render(); });
    container.querySelectorAll('input').forEach(input => input.oninput = render);
    get('patch-download').onclick = () => downloadProject(project, 'dmx-par.json');
    get('patch-apply').onclick = () => app.sceneManager.confirmProject(project);
    render();
}
