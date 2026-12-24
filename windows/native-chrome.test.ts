import { expect,test } from 'vitest';
import { parseHTML } from 'linkedom';
import { cssForNativeChrome, createNativeChrome, chromePreference } from './millennium/nativeChrome';
const header={Header:'nativeHeader',HeaderItem:'nativeItem',DashboardBar:'dash',Clock:'clock',CurrentUserAvatar:'ava'};
const menu={Menu:'leftMenu',ItemOuter:'outer',Item:'item',ItemLabel:'label',ItemIcon:'icon',MainMenuEmbedded:'embedded',ExitAnchor:'exit',RunningAppIcon:'running'};
function doc(html:string) {return parseHTML('<html><head></head><body>'+html+'</body></html>').document as unknown as Document;}
test('styles only known real header and menu types without changing controller glyphs or layout',()=>{
 const d=doc('<header class="nativeHeader"><div class="nativeItem"></div></header><aside class="leftMenu"><div class="outer"><button class="item"><span class="label">Home</span></button></div></aside>');
 const css=cssForNativeChrome(d,[header,menu],true);
 expect(css).toContain('[class~="nativeHeader"]');
 expect(css).toContain('[class~="leftMenu"] [class~="item"]');
 expect(css).not.toMatch(/display:|pointer-events|content:|position:|height:|width:|transform:|font-size:|gpfocus|#Footer/);
 expect(d.querySelector('button')!.textContent).toBe('Home');
});
test('unknown, ambiguous, malformed maps and non-main documents fail closed',()=>{
 const d=doc('<div class="nativeHeader secondHeader leftMenu"></div>');
 expect(cssForNativeChrome(d,[header,{...header,Header:'secondHeader'},{...menu,Item:'x"];body'}],true)).toBe('');
 expect(cssForNativeChrome(d,[header],false)).toBe('');
});
test('reversible style manager owns one style per document and clears only its styles',()=>{
 const a=doc('<header class="nativeHeader"></header>'), b=doc('<aside class="leftMenu"></aside>'), foreign=doc('<header class="nativeHeader"></header>');
 const other=a.createElement('style');a.head.appendChild(other);
 const manager=createNativeChrome();
 manager.sync([{doc:a,main:true},{doc:b,main:false}],[header,menu]);
 manager.sync([{doc:a,main:true},{doc:b,main:false}],[header,menu]);
 expect(a.head.querySelectorAll('style')).toHaveLength(2);
 expect(b.head.querySelectorAll('style')).toHaveLength(1);
 expect(foreign.head.querySelectorAll('style')).toHaveLength(0);
 manager.sync([{doc:a,main:true}],[header,menu]);
 expect(b.head.querySelectorAll('style')).toHaveLength(0);
 manager.clear();expect(a.head.querySelectorAll('style')).toHaveLength(1);
 expect(a.head.firstChild).toBe(other);
});
test('preference is explicitly opt-in, per account and storage failure does not enable',()=>{
 const data=new Map<string,string>();const storage={getItem:(key:string)=>data.get(key)??null,setItem:(key:string,value:string)=>{data.set(key,value);}};
 const a=chromePreference(storage,'123'), b=chromePreference(storage,'456');
 expect(a.get()).toBe(false);let updates=0;a.subscribe(()=>updates++);
 a.set(true);expect(a.get()).toBe(true);expect(updates).toBe(1);expect(b.get()).toBe(false);
 expect(chromePreference(storage,'123').get()).toBe(true);
 const broken=chromePreference({...storage,setItem(){throw Error('denied')}},'999');
 expect(()=>broken.set(true)).toThrow();expect(broken.get()).toBe(false);
});

test('the verified Vite class tokens work when the runtime class registry is empty',()=>{
 const d=doc('<div class="fWRX0yh9hj0-"><div class="b2KPbm3TAf0-"></div></div><aside class="MpPJsmTR8Mc-"><div class="NUH730g8h9I-"></div></aside>');
 const css=cssForNativeChrome(d,[],true);
 expect(css).toContain('[class~="fWRX0yh9hj0-"]');
 expect(css).toContain('[class~="MpPJsmTR8Mc-"]');
});

test('missing or throwing nav-tree API must not discard the known main document',async()=>{
 const {collectChromeDocuments}=await import('./millennium/nativeChrome');
 const main=doc('<header></header>'), menu=doc('<aside></aside>'), foreign=doc('<header></header>');
 const store={GamepadUIMainWindowInstance:{BrowserWindow:{document:main,name:'Gamepad'}}, SteamUIWindows:[
    {BrowserWindow:{document:menu,name:'MainMenu_123'}},{BrowserWindow:{document:foreign,name:'QuickAccess_123'}}]};
 expect(collectChromeDocuments(store,()=>undefined)).toEqual([{doc:main,main:true},{doc:menu,main:false}]);
 expect(collectChromeDocuments(store,()=>{throw Error('not initialized')})).toEqual([{doc:main,main:true},{doc:menu,main:false}]);
});
