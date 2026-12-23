import { settings } from '../src/data/settings';
import { patchGamePage } from '../src/patches/gamePage';
import { patchHomePage } from '../src/patches/homePage';
import { stopDownloads } from '../src/home/downloadStore';
import { stopStatus } from '../src/home/statusStore';
import { adapt, ready, reset } from './bridge';

export interface Host {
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
        const errors = [];
        for (const fn of cleanup.reverse()) {
            try { fn(); } catch (e) { errors.push(e); }
        }
        busy = false;
        if (errors.length) throw new AggregateError(errors, 'Incomplete detach');
    }
    try {
        reset();
        await settings.load();
        cleanup.push(stopStatus, stopDownloads, patchGamePage());
        cleanup.push(patchHomePage());
        if (!ready() || !host.bigPicture || !host.cleanSession) throw Error('Routes unavailable');
        const cache = new WeakMap<object, ReturnType<typeof adapt>>();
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
        return stop;
    } catch (e) {
        stop();
        throw e;
    }
}
