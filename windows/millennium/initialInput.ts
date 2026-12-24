/** Steam's observed native navigation-source enum on the tested Vite build.
 * Call the native source transition once; never replay a key or substitute icons. */
const GAMEPAD=1, KEYBOARD_SIMULATOR=2, MOUSE=3;
type Source={eActivationSourceType?:number;nActiveGamepadIndex?:number};
type Nav={
    NavigationSource?:{Value?:Source};
    OnNavigationTypeChange?(source:number):void;
};
type ControllerStore={
    DoControllerListQuery?():Promise<unknown>;
    GetControllers?():unknown[];
};
export async function initializeKeyboardHints(navValue:unknown,storeValue:unknown,current:()=>boolean,diagnostic:(reason:string)=>void=()=>{}):Promise<boolean>{
    const nav=navValue as Nav|undefined, store=storeValue as ControllerStore|undefined;
    try {
        if (!current() || typeof nav?.OnNavigationTypeChange!=='function' ||
            typeof store?.DoControllerListQuery!=='function' || typeof store.GetControllers!=='function') {diagnostic('native source or controller store unavailable');return false;}
        const before=nav.NavigationSource?.Value;
        diagnostic('source '+before?.eActivationSourceType+', active index '+before?.nActiveGamepadIndex);
        // Native Big Picture can show default pad glyphs for mouse as well as startup gamepad source.
        // Never override a current controller or an already selected keyboard/touch source.
        if (!before || (before.eActivationSourceType!==GAMEPAD && before.eActivationSourceType!==MOUSE) ||
            (typeof before.nActiveGamepadIndex==='number' && before.nActiveGamepadIndex>=0)) return false;
        let timer:ReturnType<typeof setTimeout>|undefined;
        try {
            await Promise.race([store.DoControllerListQuery(),new Promise((_,reject)=>{
                timer=setTimeout(()=>reject(Error('controller query timed out')),3000);
            })]);
        } finally {clearTimeout(timer);}
        if (!current() || nav.NavigationSource?.Value!==before) {diagnostic('input or session changed during query');return false;}
        const devices=store.GetControllers();
        diagnostic('controller count '+(Array.isArray(devices)?devices.length:'unknown'));
        if (!Array.isArray(devices) || devices.length!==0) return false;
        nav.OnNavigationTypeChange(KEYBOARD_SIMULATOR);
        return true;
    } catch { diagnostic('query failed or timed out');return false; }
}
