import {ReactNode,useSyncExternalStore} from 'react';

// Decky remains available by default. Windows can release already-mounted
// surfaces when another theme takes control, even if Steam retains the route.
let available = true;
const listeners = new Set<()=>void>();
const subscribe = (listener:()=>void) => {
    listeners.add(listener);
    return () => {listeners.delete(listener);};
};
const snapshot = () => available;

export function setHostAvailable(value:boolean) {
    if(available===value)return;
    available=value;
    for(const listener of listeners)listener();
}

export function HostAvailabilityGate({children,fallback=null}:{children?:ReactNode;fallback?:ReactNode}) {
    return useSyncExternalStore(subscribe,snapshot,snapshot) ? children : fallback;
}
