// Node 24.5+ platform smoke. Exercise the same source with a temporary storage provider.
import {locks} from 'node:worker_threads';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {openProfile,claim} from './profile.ts';

const root=fs.mkdtempSync(path.join(os.tmpdir(),'gg-profile-'));
try {
    const storage={
        getItem:key=>fs.existsSync(path.join(root,key))?fs.readFileSync(path.join(root,key),'utf8'):null,
        setItem:(key,value)=>fs.writeFileSync(path.join(root,key),value)
    };
    const first=openProfile({account:'10',storage});
    first.save({...first.initial,coverShape:'square',spotlightHome:false});
    const second=openProfile({account:'10',storage});
    assert.equal(second.initial.coverShape,'square');
    assert.equal(second.initial.spotlightHome,false);
    assert.equal(openProfile({account:'11',storage}).initial.spotlightHome,true);
    const release=await claim(locks);
    try { await assert.rejects(claim(locks),/already running/); } finally { release(); }
    console.log('Profile disk round trip, account separation and exclusive ownership passed',os.platform());
} finally {
    fs.rmSync(root,{recursive:true,force:true});
}
