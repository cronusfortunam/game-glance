import {createAdapter} from './windows-lab.mjs';
import {makeBindings} from './gg-native.mjs';

// No unverified activation. A separate disposable host must supply its own
// isolation check and settings entry. Missing or expired authorization stays native.
export function createHost(scopeOf, lab) {
    let patch, navigate, stop, pending, account, revision=0;
    const observers=new Set();
    const subscribe=fn=>{observers.add(fn);return ()=>observers.delete(fn);};
    const snapshot=()=>revision;
    const invalidate=()=>{ revision++; for (const fn of observers) fn(); };
    function current() {
        const {app}=scopeOf();
        return app?.BHasCurrentUser() ? app.GetCurrentUser()?.strSteamID : undefined;
    }
    const clean=()=>lab?.isolated===true && lab.cleanSession===true && current()===account;
    function detach() {
        const dispose=stop;
        stop=undefined;
        patch=undefined;
        account=undefined;
        dispose?.();
        invalidate();
    }
    async function attach(id) {
        if (!id || !lab?.isolated || lab.cleanSession!==true || pending || stop) return;
        account=id;
        const scope=scopeOf();
        const api=createAdapter(makeBindings({...scope,navigate:path=>{
            if (!navigate || !clean()) throw Error('Detached');
            return navigate(path);
        }}));
        const active=api.startStandalone(id,{
            get cleanSession(){return clean();},
            get bigPicture(){return !!navigate;},
            invalidateRoutes:invalidate,
            registerSettings:(name,page)=>lab.registerSettings(name,page),
            subscribe(fn){patch=fn;return ()=>{patch=undefined;};}
        });
        pending=active;
        try {
            const dispose=await active;
            if (!navigate || !clean()) { dispose(); return; }
            stop=dispose;
            invalidate();
        } finally { pending=undefined; }
    }
    return {
        useRoutes(go) {
            if (!lab) return;
            const {q}=scopeOf();
            const id=current();
            q.useSyncExternalStore(subscribe,snapshot);
            q.useLayoutEffect(()=>{navigate=go;return ()=>{navigate=undefined;};},[go,id]);
            q.useEffect(()=>{
                attach(id).catch(error=>{detach();lab?.report?.(error);});
                return detach;
            },[id]);
        },
        transform(props) {
            try {return patch && stop && clean() ? patch(props) : props;}
            catch {return props;}
        },
        detach
    };
}
