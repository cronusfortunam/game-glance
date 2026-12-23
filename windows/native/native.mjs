import {bind,findInReactTree,createReactTreePatcher} from './scope.mjs';
import {afterPatch,beforePatch} from '@decky/ui/dist/utils/patcher.js';

// Expose only the narrow patch helpers. Importing the UI package root eagerly
// enumerates webpack modules and is incompatible with this Vite client.
export function makeBindings(scope) {
    const bindings = bind(scope);
    Object.assign(bindings.ui,{afterPatch,beforePatch,findInReactTree,createReactTreePatcher});
    return bindings;
}
