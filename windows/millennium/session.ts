export const PLUGIN_ID = 'com.cronusfortunam.game-glance-windows';

// Keep unknown plugins blocked. CSS Loader may coexist only when the actual
// Big Picture document positively has no CSS Loader theme styles.
export function cleanInventory(raw:string|null, cssLoaderStyles?:boolean):boolean {
    if (!raw) return false;
    const ids = raw.trim().split(/\s+/);
    return ids.includes(PLUGIN_ID) && ids.every(id=>id===PLUGIN_ID || id==='core' || id==='millennium' || id==='plugins-hub' || id==='NativeGameLinkForSteam' || id==='casita-power-menu' || (id==='css-loader' && cssLoaderStyles===false));
}
export function steamId64(id:number):string|undefined {
    if (!Number.isInteger(id) || id<=0 || id>0xffffffff) return undefined;
    return String(76561197960265728n+BigInt(id));
}
