import {test} from 'node:test';
import assert from 'node:assert/strict';
import {workspace} from './sandbox.mjs';
import {readFileSync,readdirSync,rmSync,mkdtempSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {DOMParser} from 'linkedom';

test('isolated Windows guest receives only fresh lab directories',()=>{
    const base=mkdtempSync(join(tmpdir(),'glance & test-'));
    try {
        const first=workspace(base);
        const second=workspace(base);
        assert.notEqual(first.dir,second.dir);
        const xml=readFileSync(first.file,'utf8');
        const doc=new DOMParser().parseFromString(xml,'text/xml');
        const folders=Array.from(doc.querySelectorAll('MappedFolder'));
        assert.equal(folders.length,2);
        for(const [i,folder] of folders.entries()){
            assert.equal(folder.querySelector('HostFolder').textContent,[first.input,first.results][i]);
            assert.equal(folder.querySelector('ReadOnly').textContent,i===0?'true':'false');
        }
        assert.equal(doc.querySelector('ClipboardRedirection').textContent,'Disable');
        assert.deepEqual(readdirSync(first.results),[]);
        assert.deepEqual(readdirSync(first.input),['baseline.ps1']);
        const ps=readFileSync(join(first.input,'baseline.ps1'),'utf8');
        assert.ok(ps.indexOf('Get-AuthenticodeSignature') < ps.indexOf('Start-Process'));
        assert.doesNotMatch(ps+xml,/ExecutionPolicy|cef-enable|remote-debugging|noverifyfiles/i);
    } finally {rmSync(base,{recursive:true,force:true});}
});
