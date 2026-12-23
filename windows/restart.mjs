import {execFileSync} from 'node:child_process';
import {mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const lab=mkdtempSync(join(tmpdir(),'glance-storage-'));
try {
    for(const mode of ['save','restore']) {
        execFileSync(process.execPath,['--experimental-webstorage','--localstorage-file='+join(lab,'profile.db'),
            'windows/ui-smoke.mjs',mode],{stdio:'inherit'});
    }
} finally { rmSync(lab,{recursive:true,force:true}); }
