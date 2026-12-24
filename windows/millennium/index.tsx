// Starlight resolves these imports to Millennium's native Steam runtime.
import * as SDK from 'millennium';
import * as React from 'react';
import * as JSX from 'react/jsx-runtime';
import * as DOM from 'react-dom';
import { createAdapter } from '../../dist/windows-lab.mjs';
import { createRouteHost, GAMEPAD } from './router';
import { cleanInventory, steamId64 } from './session';
import { InlineSettingsPanel } from './InlineSettingsPanel';
import { initializeKeyboardHints } from './initialInput';
import { FaGamepad } from 'react-icons/fa';

export default SDK.definePlugin(() => {
    console.info('[Game Glance Lab] frontend entry');
    let dispose: (()=>void) | undefined;
    let settingsPage: React.ComponentType<{close():void}> | undefined;
    let ended = false, mode = -1, account: string|undefined, busy = false, revision=0;
    let status = 'Waiting for Big Picture';
    const listeners = new Set<()=>void>();
    const setStatus=(value:string)=>{if(status===value)return;status=value; console.warn('[Game Glance Lab] '+value);listeners.forEach(fn=>fn());};
    const inventory=()=>{
        // The plugin runs in the shared JS context. The published plugin
        // breadcrumbs belong to the actual Big Picture browser document.
        try {
            const doc=SDK.Router?.WindowStore?.GamepadUIMainWindowInstance?.BrowserWindow?.document;
            return {ids:doc?.documentElement.getAttribute('data-millennium-plugin') ?? null,
                cssLoaderStyles:doc ? !!doc.querySelector('style.css-loader-style') : undefined};
        } catch {return {ids:null,cssLoaderStyles:undefined};}
    };
    const safe=()=>{const inv=inventory();return !ended && mode===GAMEPAD && !!account && cleanInventory(inv.ids,inv.cssLoaderStyles);};
    const router = createRouteHost(SDK.routerHook as any,safe);
    const cleanup=()=>{
        ++revision;
        const stop=dispose; dispose=undefined;
        try {stop?.();} finally {settingsPage=undefined;}
    };
    const sync=async()=>{
        if (ended || busy) return;
        busy=true;
        const ticket=revision;
        try {
            const currentMode=await SteamClient.UI.GetUIMode();
            const id=steamId64(await SteamClient.WebChat.GetCurrentUserAccountID());
            if (ended || ticket!==revision) return;
            if (mode!==currentMode || account!==id) cleanup();
            mode=currentMode; account=id;
            if (!safe()) {
                cleanup();
                setStatus(mode!==GAMEPAD ? 'Open Big Picture to activate' : 'Unknown account or other plugins active; native Steam retained');
                return;
            }
            if (dispose) return;
            const currentRevision=revision;
            const adapter=createAdapter({react:React,jsx:JSX,dom:DOM,ui:SDK});
            const stop=await adapter.startStandalone(account!,{
                get bigPicture(){return mode===GAMEPAD;},
                get cleanSession(){return safe();},
                subscribe:router.subscribe,
                invalidateRoutes:router.invalidateRoutes,
                registerSettings(_name:string,Page:typeof settingsPage) {
                    settingsPage=Page;
                    return ()=>{settingsPage=undefined;};
                }
            });
            if (ended || revision!==currentRevision || !safe()) {stop(); return;}
            dispose=stop; setStatus('Game Glance route hooks registered');
            console.info('[Game Glance Lab] GamePad hooks registered');
            // Big Picture itself defaults to controller glyphs even with no pad.
            // Prefer a confirmed empty native controller list, once per session.
            try {
                const shared=globalThis as any;
                const view=SDK.Router?.WindowStore?.GamepadUIMainWindowInstance?.BrowserWindow as any;
                const nav=[SDK.Router?.NavigationManager,shared.SteamUIStore?.NavigationManager,view?.FocusNavController,shared.FocusNavController,window?.FocusNavController]
                    .find(value=>typeof value?.OnNavigationTypeChange==='function' && value?.NavigationSource);
                const isStore=(value:any)=>typeof value?.DoControllerListQuery==='function' &&
                    typeof value?.GetControllers==='function' && typeof value?.GetControllerTypeString==='function';
                const store=[shared.ControllerStore,view?.ControllerStore,(window as any)?.ControllerStore].find(isStore) ??
                    SDK.findModuleExport?.(isStore);
                console.info('[Game Glance Lab] Input resolver nav='+!!nav+', controllerStore='+!!store);
                if (await initializeKeyboardHints(nav,store,()=>!ended&&revision===currentRevision&&safe(),reason=>console.info('[Game Glance Lab] Input '+reason)))
                    console.info('[Game Glance Lab] Native keyboard hints initialized (no controllers)');
            } catch { console.warn('[Game Glance Lab] Input resolver unavailable; retaining Steam mode'); }
        } catch(e) {
            cleanup(); setStatus('Unavailable; native Steam retained');
            console.warn('[Game Glance Lab] Host unavailable',e);
        } finally {busy=false;}
    };
    function Content() {
        const label=React.useSyncExternalStore(fn=>{listeners.add(fn);return ()=>listeners.delete(fn);},()=>status);
        if (!SDK.Field || !SDK.DialogButton) return <p>Game Glance: native settings controls unavailable.</p>;
        return <>{settingsPage ? null : <SDK.Field label={label}/>}<InlineSettingsPanel Page={settingsPage} Button={SDK.DialogButton}/></>;
    }
    const modeHandle=SteamClient.UI.RegisterForUIModeChanged(next=>{
        if(mode!==next){cleanup();mode=next;account=undefined;}
        void sync();
    });
    const loginHandle=SteamClient.User.RegisterForLoginStateChange(()=>{
        cleanup(); account=undefined; void sync();
    });
    const timer=setInterval(()=>void sync(),3000);
    void sync();
    return {title:"Game Glance",icon:<FaGamepad/>,content:<Content/>,onDismount(){
        ended=true; clearInterval(timer); modeHandle.unregister(); loginHandle.unregister(); cleanup();
    }};
});
