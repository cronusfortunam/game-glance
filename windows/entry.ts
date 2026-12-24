import { claim, type Profile } from './profile';
import { Settings } from './Settings';
import { settings } from '../src/data/settings';
import { patchGamePage } from '../src/patches/gamePage';
import { patchHomePage } from '../src/patches/homePage';
import { stopDownloads } from '../src/home/downloadStore';
import { stopStatus } from '../src/home/statusStore';
import { adapt, ready, reset } from './bridge';
import { setHostAvailable } from '../src/components/HostAvailability';

export interface Host {
    profile: Profile;
    locks: Pick<LockManager,'request'>;
    registerSettings(name: string, page: typeof Settings): () => void;
    invalidateRoutes(): void;
    bigPicture: boolean;
    // Unknown plugin state is unsafe. The caller must positively confirm a clean session.
    cleanSession: boolean;
    // Subscribe at the route factory. Disposal must re-render from pristine native props.
    subscribe(transform: typeof adapt): () => void;
}

let busy = false;
export async function start(host: Host) {
    if (busy || host.bigPicture !== true || host.cleanSession !== true) throw Error('Unsafe host');
    busy = true;
    const cleanup: Array<() => void> = [];
    let closed = false;
    function stop() {
        if (closed) return;
        closed = true;
        setHostAvailable(false);
        const errors = [];
        for (const fn of cleanup.reverse()) {
            try { fn(); } catch (e) { errors.push(e); }
        }
        busy = false;
        if (errors.length) throw new AggregateError(errors, 'Incomplete detach');
    }
    try {
        cleanup.push(await claim(host.locks));
        reset(host.profile);
        cleanup.push(()=>reset());
        await settings.load();
        cleanup.push(stopStatus, stopDownloads, patchGamePage());
        cleanup.push(patchHomePage());
        if (!ready(settings.get().spotlightHome) || !host.bigPicture || !host.cleanSession) throw Error('Routes unavailable');
        let cache = new WeakMap<object, ReturnType<typeof adapt>>();
        cleanup.push(host.subscribe(route => {
            if (closed || !host.bigPicture || !host.cleanSession || !route) return route;
            const cached = cache.get(route);
            if (cached) return cached;
            const copy = adapt(route);
            if (copy !== route) {
                cache.set(route, copy);
                cache.set(copy, copy);
            }
            return copy;
        }));
        let home = settings.get().spotlightHome;
        cleanup.push(settings.subscribe(()=>{
            if (closed || home === settings.get().spotlightHome) return;
            home = settings.get().spotlightHome;
            cache = new WeakMap();
            host.invalidateRoutes();
        }));
        cleanup.push(host.registerSettings('Game Glance',Settings));
        setHostAvailable(true);
        return stop;
    } catch (e) {
        stop();
        throw e;
    }
}

// Only the standalone entry supplies browser storage. The UI remains host-neutral.
export function startStandalone(account:string, integration:Omit<Host,'profile'|'locks'>) {
    if (!window.isSecureContext || !navigator.locks) throw Error('Cannot guarantee exclusive access');
    return start({
        get bigPicture() { return integration.bigPicture; },
        get cleanSession() { return integration.cleanSession; },
        profile:{account,storage:window.localStorage},
        locks:navigator.locks,
        subscribe:fn=>integration.subscribe(fn),
        registerSettings:(name,page)=>integration.registerSettings(name,page),
        invalidateRoutes:()=>integration.invalidateRoutes()
    });
}
