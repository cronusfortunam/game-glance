// Millennium 3.8.0 EUIMode.GamePad; never use the default Desktop mode.
export const GAMEPAD = 4;
export const ROUTES = ['/library/home', '/library/app/:appid'];
type Route = {path:string; children?:object; renderFunc?:Function};
type Patch = (route:Route)=>Route;
export interface Router {
    addPatch(path:string, patch:Patch, mode:number):Patch;
    removePatch(path:string, patch:Patch, mode:number):void;
}

/** One subscription to the two supported Steam routes. */
export function createRouteHost(router:Router, safe:()=>boolean) {
    let dispose: (()=>void) | undefined;
    let activeTransform: Patch | undefined;
    const register = (transform:Patch) => {
        const handles: Array<[string,Patch]> = [];
        let active = true;
        const stop = () => {
            if (!active) return;
            active = false;
            const errors: unknown[] = [];
            for (const [path,handle] of handles.reverse()) {
                try { router.removePatch(path,handle,GAMEPAD); }
                catch (e) { errors.push(e); }
            }
            if (errors.length) throw new AggregateError(errors,'Millennium route cleanup incomplete');
        };
        try {
            for (const path of ROUTES) {
                const patch:Patch = route => {
                    if (!active || !safe() || route?.path !== path) return route;
                    try { return transform(route); } catch { return route; }
                };
                handles.push([path,router.addPatch(path,patch,GAMEPAD)]);
            }
            return stop;
        } catch (e) { stop(); throw e; }
    };
    return {
        subscribe(transform:Patch) {
            if (activeTransform) throw Error('Already subscribed');
            dispose=register(transform);
            activeTransform=transform;
            return () => {
                if (activeTransform !== transform) return;
                activeTransform=undefined;
                const current=dispose; dispose=undefined;
                current?.();
            };
        },
        invalidateRoutes() {
            if (!activeTransform) return;
            dispose?.();
            dispose=undefined;
            dispose=register(activeTransform);
        }
    };
}
