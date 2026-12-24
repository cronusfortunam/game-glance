import { useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Focusable } from '@decky/ui';
import { LuArrowLeft } from 'react-icons/lu';
import { settings, useSettings } from '../src/data/settings';
import { CATEGORY_LABELS } from '../src/data/settingsCategories';
import { RECENT_ROW, steamHomeCollections } from '../src/home/collections';
import { takeSteamFocus } from '../src/home/steamFocus';
import { HomePage, GamePage, PersonalizePage, HomeRowPicker, GameInfoPicker } from '../src/menu/components/GameGlancePages';
import { MenuAction } from '../src/menu/components/MenuAction';
import { Crumb, ToggleRow } from '../src/menu/components/SettingRows';
import type { NativeChromePreference } from './millennium/nativeChrome';
import { categoryView, HOME_ROW_VIEW, parseInfoView, returnFocusKey } from '../src/menu/views';
import { menuStyles } from '../src/menu/styles';
import { pluginStyles } from '../src/menu/pluginStyles';
import { menuScale } from '../src/menu/menuScale';
import { tokenCss } from '../src/styles/tokens';

const css = tokenCss('.gg-menu') + menuStyles + pluginStyles +
    '.gg-settings.gg-menu-native-host{background:#10141de8}.gg-settings .gg-menu-panel{overflow-y:auto;min-height:0}.gg-settings .gg-settings-back-row{display:flex;justify-content:flex-start;margin:0 0 12px}.gg-settings .gg-settings-back-row button{min-height:36px;padding:8px 14px}';
const categories = ['home','game-page','personalize'] as const;
const disabledChrome=()=>false;
const noChromeSubscription=()=>()=>{};
export function Settings({close,nativeChrome}: {close():void;nativeChrome?:NativeChromePreference}) {
    const s = useSettings();
    const chromeEnabled=useSyncExternalStore(nativeChrome?.subscribe??noChromeSubscription,nativeChrome?.get??disabledChrome);
    const [stack,setStack] = useState<string[]>([]);
    const top = stack.at(-1) ?? '';
    const [error,setError] = useState('');
    const container = useRef<HTMLDivElement>(null);
    const focus = useRef<string|null>(null);
    const rowChoices = useMemo(() => [{id:RECENT_ROW,label:'Recent games'},
        ...steamHomeCollections().map(c=>({id:c.id,label:c.name}))],[]);
    const row = rowChoices.find(c=>c.id === s.homeRow) ?? rowChoices[0];
    const back = () => {
        if (!top) return close();
        focus.current = returnFocusKey(top);
        setStack(stack.slice(0,-1));
    };
    useLayoutEffect(()=>{
        const root = container.current;
        const win = root?.ownerDocument.defaultView;
        if (!root || !win) return;
        const scale = () => root.style.setProperty('--gg-menu-scale',String(menuScale(win.innerWidth)));
        scale();
        win.addEventListener('resize',scale);
        return () => win.removeEventListener('resize',scale);
    },[]);
    useLayoutEffect(()=>{
        const root = container.current;
        if (!root) return;
        const target = Array.from(root.querySelectorAll<HTMLElement>('[data-gg-focus]'))
            .find(el=>el.dataset.ggFocus === focus.current) ?? root.querySelector<HTMLElement>('button:not(:disabled):not([data-gg-focus="gg:back"]),.Focusable');
        focus.current = null;
        target?.focus();
        if (target) takeSteamFocus(target);
    },[top]);
    const unavailable = () => setError('Metadata unavailable');
    const props = { offline:true, v:{settings:s,error:'',game:null,rowChoices,rowName:row.label,
        rowChosen:row.id,collectionRow:row.id !== RECENT_ROW},
        a:{store:settings,open:(id:string)=>setStack([...stack,id]),back,
            changeMatch:unavailable,removeOverride:unavailable,openHltb:unavailable,
            run:(change:Promise<unknown>)=>void change.then(()=>setError(''),async()=>{
                setError('Could not save changes. Check profile storage.');
                try { await settings.load(); } catch { setError('Could not reload saved settings.'); }
            })}};
    const slot = parseInfoView(top);
    return <div ref={container} className="gg-settings gg-menu-native-host">
        <style>{css}</style>
        <Focusable className="gg-menu" flow-children="column" onCancel={event=>{
            event.stopPropagation(); event.preventDefault(); back();
        }}>
            <Focusable key={top} className="gg-menu-panel" flow-children="column">
                <div className="gg-settings-back-row"><MenuAction id="gg:back" ariaLabel="Back" onAction={back}><LuArrowLeft aria-hidden="true" size={18}/></MenuAction></div>
                {slot !== null ? <GameInfoPicker {...props} slot={slot}/> :
                top === HOME_ROW_VIEW ? <HomeRowPicker {...props}/> :
                top === categoryView('home') ? <HomePage {...props}/> :
                top === categoryView('game-page') ? <GamePage {...props}/> :
                top === categoryView('personalize') ? <PersonalizePage {...props} before={nativeChrome ? <ToggleRow id="gg:personalize:nativeChrome" label="Minimal Steam menu and header" description="Keep native controls and give the menu and top bar a quieter look." checked={chromeEnabled} onChange={value=>{try{nativeChrome.set(value);setError('');}catch{setError('Could not save appearance.');}}}/> : undefined}/> :
                <>
                    <Crumb parent="Settings" title="Game Glance"/>
                    <Focusable className="gg-menu-grid gg-plugin-cards" flow-children="grid">
                        {categories.map(id=><MenuAction key={id} id={'gg:card:'+id}
                            onAction={()=>props.a.open(categoryView(id))}>{CATEGORY_LABELS[id]}</MenuAction>)}
                    </Focusable>
                    <p className="gg-plugin-note">Library, downloads and other pages use Steam’s native interface.</p>
                </>}
                {error && <p role="alert">{error}</p>}
            </Focusable>
        </Focusable>
    </div>;
}
