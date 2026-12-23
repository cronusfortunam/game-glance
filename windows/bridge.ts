import { isMemoHome } from '../src/home/guard';
// Session scoped. No calls to a Decky daemon, local server or elevated service.
const values = new Map<string, unknown>();
export function reset() {
    values.clear();
    values.set('settings', {
        enabled: true, spotlightHome: true, gameLogo: true, autoPreload: false,
        homeStatusBar: false, playerCountPill: false, wishlistDeals: false,
        libraryPage: false, mediaPage: false, mediaPageChosen: true,
        storagePage: false, downloadsPage: false, settingsPage: false,
    });
}
export function callable(method: string) {
    return async (key: string, value?: unknown) => {
        switch (method) {
            case 'kv_get': return structuredClone(values.get(key) ?? null);
            case 'kv_set': values.set(key, structuredClone(value)); return;
            case 'kv_delete': values.delete(key); return;
            case 'kv_delete_prefix': {
                let count = 0;
                for (const k of values.keys()) if (k.startsWith(key) && values.delete(k)) count++;
                return count;
            }
            default: return null;
        }
    };
}
export async function fetchNoCors(): Promise<never> {
    throw new Error('Cross-origin metadata is disabled in this Windows experiment');
}
export const toaster = { toast() {} };

type Route = { path: string; children?: object; renderFunc?: Function };
type Patch = (props: Route) => Route;
const patches = new Map<string, Patch>();
export const routerHook = {
    addPatch(path: string, patch: Patch) {
        if (patches.has(path)) throw Error('Duplicate route');
        patches.set(path, patch);
        return patch;
    },
    removePatch(path: string, patch: Patch) {
        if (patches.get(path) === patch) patches.delete(path);
    },
};
export const ready = () => patches.has('/library/home') && patches.has('/library/app/:appid');

export function adapt(route: Route): Route {
    const patch = patches.get(route?.path);
    if (!patch || !ready()) return route;
    try {
        const child = route.children as {type?: unknown; props?: {renderFunc?: unknown}} | undefined;
        if (route.path === '/library/home') {
            if (!child || Array.isArray(child)) return route;
            // Direct memo from Steam. Upstream expects a function returning that memo.
            if (isMemoHome(child)) {
                const wrapper = { ...child, type: () => child };
                const result = patch({ ...route, children: wrapper });
                if (result.children !== wrapper) return route;
                const view = wrapper.type();
                return view === child ? route : { ...route, children: view };
            }
            if (typeof child.type !== 'function') return route;
            return patch({ ...route, children: { ...child } });
        }
        if (typeof route.renderFunc === 'function') return patch({ ...route });
        if (child && typeof child.props?.renderFunc === 'function') {
            return patch({ ...route, children: { ...child, props: { ...child.props } } });
        }
        return route;
    } catch { return route; }
}
