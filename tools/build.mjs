import { copyFile, mkdir, readFile, readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { Script } from 'node:vm';

const output = 'dist';
await rm(output, { recursive: true, force: true });
await mkdir(output);
const page = await readFile('index.html', 'utf8');
const files = ['index.html', 'LICENSE', 'THIRD_PARTY_NOTICES.md'];
for (const dir of ['js', 'css']) {
    await mkdir(join(output, dir));
    for (const name of await readdir(dir)) {
        if (name.endsWith(`.${dir}`)) files.push(`${dir}/${name}`);
    }
}
for (const [, path] of page.matchAll(/<(?:script|link)\b[^>]*(?:src|href)="([^"]+)"/g)) {
    if (!files.includes(path)) throw new Error(`Missing or external asset: ${path}`);
}
for (const file of files) {
    if (file.endsWith('.js')) new Script(await readFile(file, 'utf8'), { filename: file });
    await copyFile(file, join(output, file));
}
console.log(`Built offline console: ${files.length} files in dist/`);
