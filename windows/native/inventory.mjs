import {readdirSync, lstatSync} from 'node:fs';
import {join} from 'node:path';

// Presence is a reason to stop, never to remove, rename or disable a plugin.
// No assumptions about whether an installed theme is active.
export function inventory(root) {
    const seen=new Set();
    function list(dir) {
        try {
            const full=join(root,dir);
            if(lstatSync(full).isSymbolicLink()) { seen.add('unverified directory'); return []; }
            return readdirSync(full).map(x=>x.toLowerCase());
        } catch(e) {
            if(e.code!=='ENOENT') seen.add('unknown inventory');
            return [];
        }
    }
    const files=list('.');
    if(!files.includes('steam.exe') || !files.includes('steamui')) seen.add('missing Steam');
    const cef=list('bin/cef/cef.win64');
    if(files.includes('millennium') || files.includes('millennium.dll') ||
        cef.includes('millennium.dll')) seen.add('Millennium');
    if(files.includes('version.dll') || cef.includes('version.dll')) seen.add('version.dll');
    if(files.includes('.cef-enable-remote-debugging')) seen.add('debug marker');
    for (const dir of ['millennium/plugins','millennium/themes','plugins','steamui/skins','steamui/themes']) {
        for(const entry of list(dir)) {
            if(entry.includes('nativegamelink')) seen.add('NativeGameLink');
            if(entry.includes('float')) seen.add('Float');
            if(entry.includes('css-loader')) seen.add('CSS Loader');
            if(entry.includes('decky')) seen.add('Decky');
        }
    }
    return [...seen];
}
