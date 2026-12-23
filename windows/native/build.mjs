import {execFileSync} from 'node:child_process';
execFileSync('npx',['--yes','esbuild@0.25.12','windows/native/native.mjs',
    '--platform=browser','--format=esm','--bundle','--outfile=dist/gg-native.mjs'],
    {shell:process.platform==='win32',stdio:'inherit'});
import {copyFileSync} from 'node:fs';
copyFileSync('windows/native/host.mjs','dist/gg-host.mjs');
copyFileSync('windows/native/environment.mjs','dist/gg-environment.mjs');
