import {inventory} from './inventory.mjs';
import {prepare} from './prepare.mjs';
import {join} from 'node:path';

// A plan is inert until the disposable environment supplies a verified settings
// provider. No installer, background task or file replacement is performed.
export function plan(root, environment) {
    const conflicts=inventory(root);
    if(conflicts.length) throw Error('Stop: '+conflicts.join(', '));
    if(environment?.isolated!==true || environment.cleanSession!==true ||
        typeof environment.registerSettings!=='function') throw Error('Unverified host');
    return {name:'chunk~5ad53110ba.js',source:prepare(join(root,'steamui')),environment};
}
