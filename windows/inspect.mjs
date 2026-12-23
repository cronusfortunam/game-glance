// Read-only inspection of a steamui directory or an offline copy. Never execute client code.
import { readFileSync, statSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const root = process.argv[2];
if (!root) throw Error('Expected path to steamui directory');
function read(name) {
    const file = join(root,name);
    try {
        const stat = statSync(file);
        if (!stat.isFile() || stat.size > 64*1024*1024) throw Error('Unexpected input');
        return readFileSync(file,'utf8');
    } catch (e) { if (e.code === 'ENOENT') return ''; throw e; }
}
const html = read('index.html');
const library = read('library.js');
let ui = read('ui.js');
if (!ui) {
    for (const name of readdirSync(root)) {
        if (!/^chunk~[a-z0-9]+\.js$/i.test(name)) continue;
        const candidate = read(name);
        if (candidate.includes('.Library.Home()') && candidate.includes('.Library.App.Root()')) {
            ui = candidate;
            break;
        }
    }
}
const scripts = library + '\n' + ui;
const report = {
    stamp: html.match(/CLSTAMP\s*=\s*["'](\d+)["']/)?.[1] ?? null,
    moduleEntry: /<script[^>]+type=["']module["'][^>]+src=["']\/library\.js/.test(html),
    filesPresent: [!!html,!!library,!!ui],
    webpackMarker: scripts.includes('webpackChunksteamui'),
    home: /path:\s*[\w$]+\.Library\.Home\(\),\s*children:/.test(ui),
    app: /path:\s*[\w$]+\.Library\.App\.Root\(\),\s*children:[\s\S]{0,100}renderFunc:/.test(ui),
    canInstall: false
};
console.log(JSON.stringify(report,null,2));
if (!report.filesPresent.every(Boolean)) process.exitCode = 2;
