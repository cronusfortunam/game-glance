type MapClass = Record<string, unknown>;
export type ChromeDocument = {doc:Document;main:boolean};
type StorageLike=Pick<Storage,'getItem'|'setItem'>;
export type NativeChromePreference=ReturnType<typeof chromePreference>;
const valid=(value:unknown):value is string=>typeof value==='string' && /^[A-Za-z0-9_-]+$/.test(value);
const selector=(value:string)=>'[class~="'+value+'"]';
const headerKeys=['Header','HeaderItem','DashboardBar','Clock','CurrentUserAvatar'] as const;
const menuKeys=['Menu','ItemOuter','Item','ItemLabel','ItemIcon'] as const;

// Millennium 3.8.0 class maps, independently confirmed against the real Steam
// 1797911173 CSS in Windows Sandbox. Only use when the exact root is in the
// intended GamePad document; no guessed selectors or global fallback CSS.
const verifiedViteMaps:MapClass[]=[
    {Header:'fWRX0yh9hj0-',HeaderItem:'b2KPbm3TAf0-',DashboardBar:'tR1cGD328Pg-',Clock:'JB0I-4VGcik-',CurrentUserAvatar:'_1sxQzJMAGQg-'},
    {Menu:'MpPJsmTR8Mc-',ItemOuter:'J-MX1wQSIYU-',Item:'NUH730g8h9I-',ItemLabel:'zAWgbOhGjXE-',ItemIcon:'Myk2cPn2rso-',ExitAnchor:true,MainMenuEmbedded:true},
    {Menu:'cTzdmBsj0u8-',ItemOuter:'kT2EQLNh0vw-',Item:'K8qCeOKfwRI-',ItemLabel:'niyvQOS3y0E-',ItemIcon:'Ky5f7imkfko-',ExitAnchor:true,RunningAppIcon:true}
];

type NativeWindow={document:Document;name?:string};
type NativeStore={GamepadUIMainWindowInstance?:{BrowserWindow?:NativeWindow};SteamUIWindows?:Array<{BrowserWindow?:NativeWindow}>};
const isMainMenu=(name:unknown)=>typeof name==='string' && /^MainMenu(?:_|$)/.test(name);
/** An optional unstable SDK navigation tree must never block the known main doc. */
export function collectChromeDocuments(store:NativeStore|undefined,getTrees?:()=>unknown):ChromeDocument[] {
    const main=store?.GamepadUIMainWindowInstance?.BrowserWindow?.document;
    if(!main)return [];
    const docs:ChromeDocument[]=[{doc:main,main:true}];
    const add=(win:NativeWindow|undefined)=>{
        if(win && isMainMenu(win.name) && win.document && !docs.some(d=>d.doc===win.document))docs.push({doc:win.document,main:false});
    };
    for(const entry of store?.SteamUIWindows??[])try{add(entry.BrowserWindow);}catch{}
    try{
        const trees=getTrees?.();
        if(Array.isArray(trees))for(const tree of trees){
            if(tree?.id!=='MainMenu-NA' && tree?.m_ID!=='MainMenu-NA')continue;
            const doc=tree?.m_Root?.m_element?.ownerDocument ?? tree?.Root?.Element?.ownerDocument;
            add(doc?.defaultView);
        }
    }catch{}
    return docs;
}

function liveMap(doc:Document,maps:readonly MapClass[],keys:readonly string[],fingerprint:(map:MapClass)=>boolean) {
    const found=new Map<string,Record<string,string>>();
    for(const map of maps) {
        if(!map || !fingerprint(map) || !keys.every(key=>valid(map[key]))) continue;
        const chosen=Object.fromEntries(keys.map(key=>[key,map[key] as string]));
        if(!doc.querySelector(selector(chosen[keys[0]]))) continue;
        found.set(JSON.stringify(chosen),chosen);
    }
    return found.size===1 ? [...found.values()][0] : undefined;
}

/** Cosmetics only; never replace any native element, its actions, glyphs, or focus. */
export function cssForNativeChrome(doc:Document,maps:readonly MapClass[],main:boolean):string {
    const output:string[]=[];
    const candidates=[...maps,...verifiedViteMaps];
    const h=main && liveMap(doc,candidates,headerKeys,m=>!!m.HeaderDownloadContainer || !!m.DashboardBar);
    if(h) {
        const root=selector(h.Header);
        output.push(
            root+'{background:linear-gradient(180deg,rgba(7,12,19,.93),rgba(7,12,19,.40))!important;box-shadow:inset 0 -1px 0 rgba(255,255,255,.07)}',
            root+' '+selector(h.HeaderItem)+'{border-radius:999px}',
            root+' '+selector(h.Clock)+'{font-weight:550;letter-spacing:.015em}',
            root+' '+selector(h.CurrentUserAvatar)+'{border-radius:50%}'
        );
    }
    const m=liveMap(doc,candidates,menuKeys,map=>!!map.ExitAnchor && (!!map.MainMenuEmbedded || !!map.RunningAppIcon));
    if(m) {
        const root=selector(m.Menu);
        output.push(
            root+'{background:linear-gradient(155deg,#111b26,#080e15)!important;box-shadow:inset -1px 0 0 rgba(255,255,255,.07)}',
            root+' '+selector(m.ItemOuter)+','+root+' '+selector(m.Item)+'{border-radius:12px}',
            root+' '+selector(m.ItemLabel)+'{font-weight:550;letter-spacing:.012em}'
        );
    }
    return output.join('\n');
}

/** Keep an exact reference to each injected style. Never remove other plugins' styles. */
export function createNativeChrome() {
    const owned=new Map<Document,HTMLStyleElement>();
    function remove(doc:Document){const style=owned.get(doc);owned.delete(doc);try{style?.remove();}catch{}}
    return {
        sync(docs:readonly ChromeDocument[],maps:readonly MapClass[]){
            const wanted=new Set<Document>();
            for(const {doc,main} of docs) {
                try {
                    const css=cssForNativeChrome(doc,maps,main);
                    if(!css || !doc.head) continue;
                    wanted.add(doc);
                    let style=owned.get(doc);
                    if(!style?.isConnected){style=doc.createElement('style');style.setAttribute('data-game-glance-native-chrome','');style.textContent=css;doc.head.appendChild(style);owned.set(doc,style);}
                    else if(style.textContent!==css) style.textContent=css;
                }catch{remove(doc);}
            }
            for(const doc of owned.keys()) if(!wanted.has(doc)) remove(doc);
            return owned.size;
        },
        clear(){for(const doc of owned.keys()) remove(doc);}
    };
}
export function chromePreference(storage:StorageLike,account:string) {
    if(!/^\d{1,20}$/.test(account)) throw Error('Invalid account');
    const key='game-glance.windows.native-chrome.v1.'+account;
    let enabled=false;
    try{enabled=storage.getItem(key)==='true';}catch{}
    const listeners=new Set<()=>void>();
    return {
        get:()=>enabled,
        subscribe(fn:()=>void){listeners.add(fn);return ()=>{listeners.delete(fn);};},
        set(value:boolean){
            if(value===enabled)return;
            storage.setItem(key,String(value));
            enabled=value;
            for(const fn of listeners)fn();
        }
    };
}
