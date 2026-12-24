// Starlight resolves these imports to Millennium's native Steam runtime.
import * as SDK from 'millennium';
import * as React from 'react';
import * as JSX from 'react/jsx-runtime';
import * as DOM from 'react-dom';
import { createAdapter } from '../../dist/windows-lab.mjs';
import { createRouteHost, GAMEPAD } from './router';
import { cleanInventory, steamId64 } from './session';
import { InlineSettingsPanel } from './InlineSettingsPanel';
import { FaGamepad } from 'react-icons/fa';
import { createNativeChrome, chromePreference, type NativeChromePreference, type ChromeDocument } from './nativeChrome';

export default SDK.definePlugin(() => {
    let dispose: (()=>void) | undefined;
    let settingsPage: React.ComponentType<{close():void;nativeChrome?:NativeChromePreference}> | undefined;
    const chrome=createNativeChrome();
    let preference:NativeChromePreference|undefined;
    let stopChromePreference:(()=>void)|undefined;
    let ended = false, mode = -1, account: string|undefined, busy = false, revision=0;
    let status = 'Waiting for Big Picture';
    const listeners = new Set<()=>void>();
    const setStatus=(value:string)=>{if(status===value)return;status=value; console.warn('[Game Glance Lab] '+value);listeners.forEach(fn=>fn());};
    const inventory=()=>{
        // The plugin runs in the shared JS context. The published plugin
        // breadcrumbs belong to the actual Big Picture browser document.
        try {
            const doc=SDK.Router?.WindowStore?.GamepadUIMainWindowInstance?.BrowserWindow?.document;
            return doc?.documentElement.getAttribute('data-millennium-plugin') ?? null;
        } catch {return null;}
    };
    const safe=()=>!ended && mode===GAMEPAD && !!account && cleanInventory(inventory());
    const router = createRouteHost(SDK.routerHook as any,safe);
    const syncChrome=()=>{
        if(!dispose || !safe() || !preference?.get()) { chrome.clear(); return; }
        try {
            const store=SDK.Router?.WindowStore;
            const main=store?.GamepadUIMainWindowInstance?.BrowserWindow?.document;
            if(!main){chrome.clear();return;}
            const docs:ChromeDocument[]=[{doc:main,main:true}];
            for(const w of store?.SteamUIWindows??[]) {
                const win=w.BrowserWindow;
                if(win && /^MainMenu(?:_|$)/.test(win.name) && win.document!==main) docs.push({doc:win.document,main:false});
            }
            // The navigation tree is the SDK's own way of locating menu popup documents.
            if(typeof SDK.getGamepadNavigationTrees==='function') {
                const tree=SDK.getGamepadNavigationTrees().find((t:any)=>t?.id==='MainMenu-NA');
                const doc=tree?.m_Root?.m_element?.ownerDocument;
                if(doc && doc!==main && /^MainMenu(?:_|$)/.test(doc.defaultView?.name??'') && !docs.some(d=>d.doc===doc)) docs.push({doc,main:false});
            }
            chrome.sync(docs,SDK.classMapList??[]);
        } catch {chrome.clear();}
    };
    const cleanup=()=>{
        ++revision;
        stopChromePreference?.();stopChromePreference=undefined;preference=undefined;chrome.clear();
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
            if (dispose) {syncChrome();return;}
            const currentRevision=revision;
            const adapter=createAdapter({react:React,jsx:JSX,dom:DOM,ui:SDK});
            const pref=chromePreference(window.localStorage,account!);
            const stop=await adapter.startStandalone(account!,{
                get bigPicture(){return mode===GAMEPAD;},
                get cleanSession(){return safe();},
                subscribe:router.subscribe,
                invalidateRoutes:router.invalidateRoutes,
                registerSettings(_name:string,Page:typeof settingsPage) {
                    settingsPage=Page ? ({close})=><Page close={close} nativeChrome={pref}/> : undefined;
                    return ()=>{settingsPage=undefined;};
                }
            });
            if (ended || revision!==currentRevision || !safe()) {stop(); return;}
            dispose=stop; preference=pref; stopChromePreference=pref.subscribe(syncChrome);syncChrome(); setStatus('Game Glance route hooks registered');
            console.info('[Game Glance Lab] GamePad hooks registered');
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
