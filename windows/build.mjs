import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
const args = ['--yes','esbuild@0.25.12','windows/entry.ts','--bundle','--format=cjs',
    '--platform=browser','--target=chrome120','--external:react','--external:react-dom',
    '--external:@decky/ui','--alias:@decky/api=./windows/bridge.ts','--outfile=dist/windows-core.cjs',
    '--metafile=dist/windows-meta.json'];
execFileSync('npx', args, { stdio:'inherit', shell: process.platform === 'win32' });
const meta = JSON.parse(readFileSync('dist/windows-meta.json','utf8'));
const out = meta.outputs['dist/windows-core.cjs'];
for (const component of ['src/home/SpotlightHome.tsx','src/components/GameHero.tsx','windows/bridge.ts','windows/Settings.tsx','src/menu/components/GameGlancePages.tsx']) {
    if (!out.inputs[component]?.bytesInOutput) throw Error('Missing ' + component);
}
if (Object.keys(meta.inputs).some(path => path.includes('@decky/api/')) ||
    out.imports.some(i => !['react','react/jsx-runtime','react-dom','@decky/ui'].includes(i.path)))
    throw Error('Unexpected dependency');
const code = readFileSync('dist/windows-core.cjs','utf8');
if (code.includes('webpackChunksteamui') || code.includes('deckyLoaderAPIInit')) throw Error('Unsafe eager startup');
writeFileSync('dist/windows-lab.mjs', `
export function createAdapter({react, jsx, dom, ui}) {
    const modules = new Map([['react',react],['react/jsx-runtime',jsx],['react-dom',dom],['@decky/ui',ui]]);
    for (const [name, value] of modules) if (!value) throw Error('Missing host module '+name);
    for (const key of ['DialogButton','ToggleField','Focusable','Navigation','afterPatch','createReactTreePatcher','findInReactTree','appDetailsClasses'])
        if (!ui[key]) throw Error('Missing UI member '+key);
    const require = name => {
        if (!modules.has(name)) throw Error('Unknown import '+name);
        return modules.get(name);
    };
    const module = {exports:{}};
    ${code}
    return module.exports;
}
`);
console.log('Included both upstream views. Host imports:', [...new Set(out.imports.map(i => i.path))]);
