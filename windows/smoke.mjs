import {session} from './fixture.mjs';
import assert from 'node:assert/strict';
import * as react from 'react';
import * as jsx from 'react/jsx-runtime';
import * as dom from 'react-dom';
import { createAdapter } from '../dist/windows-lab.mjs';

assert.throws(() => createAdapter({react,jsx,dom}), /Missing host module/);
const missing = () => { throw Error('Unexpected call into native UI'); };
const ui = { ToggleField:missing, DialogButton:missing, Focusable: missing, Navigation: {}, afterPatch: missing,
    createReactTreePatcher: missing, findInReactTree: missing, appDetailsClasses:{} };
const {start} = createAdapter({react,jsx,dom,ui});
let count = 0;
for (let i=0; i<10; i++) {
    const stop = await start({...session(),bigPicture:true, cleanSession:true, subscribe(fn) {
        const route = {path:'/friends'};
        assert.equal(fn(route),route);
        count++;
        return () => count--;
    }});
    assert.equal(count,1);
    stop();
    stop();
    assert.equal(count,0);
}
console.log('Bundle smoke passed, 10 isolated cycles');
