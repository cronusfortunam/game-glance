export const PLUGIN_ID = 'com.cronusfortunam.game-glance-windows';

// Until coexistence tests exist, allow only a verified inventory of this plugin
// and Millennium's own core plus the settings-only Plugins Hub. Do not disable other plugins.
export function cleanInventory(raw:string|null):boolean {
    if (!raw) return false;
    const ids = raw.trim().split(/\s+/);
    return ids.includes(PLUGIN_ID) && ids.every(id=>id===PLUGIN_ID || id==='core' || id==='millennium' || id==='plugins-hub');
}
export function steamId64(id:number):string|undefined {
    if (!Number.isInteger(id) || id<=0 || id>0xffffffff) return undefined;
    return String(76561197960265728n+BigInt(id));
}
