import { expect, test } from 'vitest';
import { createRouteHost, GAMEPAD, ROUTES } from './millennium/router';

function harness(fail?: string) {
    const patches = new Map<string, {patch: (r:any)=>any, mode:number}>();
    return { patches, router: {
        addPatch(path:string, patch:(r:any)=>any, mode:number) {
            if (path === fail) throw new Error('registration failed');
            if (patches.has(path)) throw new Error('duplicate');
            patches.set(path,{patch,mode});
            return patch;
        },
        removePatch(path:string, patch:(r:any)=>any, mode:number) {
            const item = patches.get(path);
            if (!item || item.patch !== patch || item.mode !== mode) throw Error('wrong registration');
            patches.delete(path);
        }
    }};
}

test('registers only Big Picture Home and Game Info and removes exact handles',()=>{
    const {router,patches} = harness();
    const host = createRouteHost(router,()=>true);
    const stop = host.subscribe(r=>({...r,children:{...r.children,marker:true}}));
    expect([...patches.keys()]).toEqual(ROUTES);
    expect([...patches.values()].every(item=>item.mode === GAMEPAD)).toBe(true);
    const old = patches.get(ROUTES[0])!.patch;
    const native = {path:ROUTES[0],children:{type:'native'}};
    expect(old(native).children.marker).toBe(true);
    expect(native.children).toEqual({type:'native'});
    host.invalidateRoutes();
    expect(patches.size).toBe(2);
    stop(); stop();
    expect(patches.size).toBe(0);
    expect(old(native)).toBe(native);
});
test('a partial registration never leaves the first route patched',()=>{
    const {router,patches} = harness(ROUTES[1]);
    expect(()=>createRouteHost(router,()=>true).subscribe(r=>r)).toThrow('registration failed');
    expect(patches.size).toBe(0);
});
test('when unsafe or transform throws, return original native route',()=>{
    let safe=true;
    const {router,patches}=harness();
    const stop=createRouteHost(router,()=>safe).subscribe(()=>{throw Error('unknown route shape');});
    const route={path:ROUTES[0],children:{type:'native'}};
    const cb=patches.get(ROUTES[0])!.patch;
    expect(cb(route)).toBe(route);
    safe=false;
    expect(cb(route)).toBe(route);
    stop();
});

test('unknown or conflicting plugin inventory refuses to activate', async()=>{
    const {cleanInventory,steamId64} = await import('./millennium/session');
    expect(cleanInventory(null)).toBe(false);
    expect(cleanInventory('com.cronusfortunam.game-glance-windows native-game-link')).toBe(false);
    expect(cleanInventory('com.cronusfortunam.game-glance-windows plugins-hub NativeGameLinkForSteam')).toBe(true);
    expect(cleanInventory('com.cronusfortunam.game-glance-windows plugins-hub NativeGameLinkForSteam css-loader', false)).toBe(true);
    expect(cleanInventory('com.cronusfortunam.game-glance-windows plugins-hub NativeGameLinkForSteam css-loader casita-power-menu', false)).toBe(true);
    expect(cleanInventory('com.cronusfortunam.game-glance-windows casita-power-menu unknown-plugin')).toBe(false);
    expect(cleanInventory('com.cronusfortunam.game-glance-windows NativeGameLinkForSteam unknown-plugin')).toBe(false);
    expect(cleanInventory('com.cronusfortunam.game-glance-windows css-loader')).toBe(false);
    expect(cleanInventory('com.cronusfortunam.game-glance-windows plugins-hub css-loader', false)).toBe(true);
    expect(cleanInventory('com.cronusfortunam.game-glance-windows plugins-hub css-loader', true)).toBe(false);
    expect(cleanInventory('com.cronusfortunam.game-glance-windows css-loader unverified-plugin', false)).toBe(false);
    expect(cleanInventory('com.cronusfortunam.game-glance-windows')).toBe(true);
    expect(cleanInventory('com.cronusfortunam.game-glance-windows plugins-hub')).toBe(true);
    expect(steamId64(0)).toBeUndefined();
    expect(steamId64(123)).toBe('76561197960265851');
});
