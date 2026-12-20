import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import P from '../js/project.js';

test.beforeEach(async ({ page }) => {
    await page.goto(new URL('../dist/index.html', import.meta.url).href);
    await expect(page.locator('#status-text')).toHaveText('Disconnesso');
});

test.afterEach(async ({ page }) => {
    expect(await page.pageErrors()).toEqual([]);
});

test('offline planner previews, bounds-checks and exports without mutating the show', async ({ page }) => {
    await page.click('[data-tab=patch]');
    await expect(page.locator('#patch-map i')).toHaveCount(512);
    await page.locator('#patch-count').fill('8');
    await page.locator('#patch-start').fill('458');
    await expect(page.locator('#patch-download')).toBeDisabled();
    await page.locator('#patch-start').fill('457');
    await page.locator('[data-look="1"]').click();
    await expect(page.locator('#look-name')).toHaveText('Tramonto');
    await expect(page.locator('#patch-summary')).toContainText('56 occupati');
    const download = page.waitForEvent('download');
    await page.click('#patch-download');
    const file = await download;
    const show = P.validate(JSON.parse(await readFile(await file.path(), 'utf8')));
    expect(show.fixtures).toHaveLength(8);
    expect(show.fixtures.at(-1).startChannel).toBe(506);
    await page.click('#patch-apply');
    await page.click('#alert-cancel');
    expect(await page.evaluate(() => dmxApp.fixtures)).toHaveLength(0);
    await page.click('[data-tab=scenes]');
    await page.locator('#load-project').setInputFiles(await file.path());
    await page.click('#alert-confirm');
    await expect(page.locator('#scene-list h3')).toHaveCount(3);
    await page.reload();
    await expect(page.locator('#fixture-list > div')).toHaveCount(8);
});

test('a scene updates the buffer, the stage and the dark fallback', async ({ page }) => {
    await page.click('[data-tab=patch]');
    await page.click('#patch-apply');
    await page.click('#alert-confirm');
    await page.getByRole('heading', { name: 'Aurora' }).click();
    expect(await page.evaluate(() => dmxApp.dmxController.dmxChannels.slice(0, 7))).toEqual([179, 57, 233, 202, 0, 0, 0]);
    await page.click('[data-tab=stage]');
    await expect(page.locator('#canvas-placeholder')).toBeHidden();
    await page.keyboard.press('w');
    expect(await page.evaluate(() => dmxApp.stageCanvas.stageFixtures[0].fixture.values[1])).toBe(255);
    await page.click('#emergency-stop');
    expect(await page.evaluate(() => dmxApp.dmxController.dmxChannels.every(v => v === 0))).toBe(true);
});

test('invalid imports and collisions leave the previous patch intact', async ({ page }) => {
    await page.click('#add-par-led');
    await page.getByRole('button', { name: 'Aggiungi', exact: true }).click();
    await page.click('[data-tab=scenes]');
    const broken = P.plan();
    broken.fixtures[1].startChannel = 3;
    await page.locator('#load-project').setInputFiles({
        name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(broken)),
    });
    await expect(page.locator('#custom-alert')).toContainText('File non valido');
    await page.click('#alert-confirm');
    await page.click('#add-par');
    await expect(page.locator('#fixture-start-channel')).toHaveValue('8');
    await page.locator('#fixture-start-channel').fill('4');
    await page.getByRole('button', { name: 'Aggiungi', exact: true }).click();
    await expect(page.locator('#custom-alert')).toContainText('Sovrapposizione');
    expect(await page.evaluate(() => dmxApp.fixtures.length)).toBe(1);
});

test('a simulated Web Serial port gets 513-byte frames and a final blackout', async ({ page }) => {
    await page.evaluate(() => {
        window.mockPort = {
            writes: [], signals: [], closed: false, released: false,
            async open(settings) { this.settings = settings; },
            async close() { this.closed = true; },
            async setSignals(s) { this.signals.push(s.break); },
            writable: { getWriter: () => ({
                write: async frame => mockPort.writes.push(Array.from(frame)),
                close: async () => {},
                releaseLock: () => { mockPort.released = true; },
            }) },
        };
        Object.defineProperty(navigator, 'serial', { value: { requestPort: async () => mockPort } });
    });
    await page.click('#connect-btn');
    await expect(page.locator('#status-text')).toHaveText('Connesso');
    await page.evaluate(() => dmxApp.dmxController.setChannel(512, 217));
    await page.waitForFunction(() => mockPort.writes.some(frame => frame[512] === 217));
    await page.click('[data-tab=patch]');
    await page.click('#patch-apply');
    await expect(page.locator('#custom-alert')).toContainText('Disconnetti');
    await page.click('#alert-confirm');
    await page.click('#connect-btn');
    await expect(page.locator('#status-text')).toHaveText('Disconnesso');
    const result = await page.evaluate(() => ({
        config: mockPort.settings, closed: mockPort.closed, released: mockPort.released,
        signals: mockPort.signals.slice(0, 2),
        validFrames: mockPort.writes.every(f => f.length === 513 && f[0] === 0),
        dark: mockPort.writes.at(-1).every(byte => byte === 0),
    }));
    expect(result).toMatchObject({
        config: { baudRate: 250000, stopBits: 2, dataBits: 8, parity: 'none' },
        signals: [true, false], validFrames: true, dark: true, closed: true, released: true,
    });
});
