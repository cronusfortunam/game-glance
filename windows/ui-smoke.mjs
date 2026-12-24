// Exercise the emitted bundle with a small DOM and stand-ins for Steam controls.
import { parseHTML } from 'linkedom';
import assert from 'node:assert/strict';
import {session} from './fixture.mjs';
import {createAdapter} from '../dist/windows-lab.mjs';
const {window} = parseHTML('<html><body><main></main></body></html>');
Object.assign(globalThis,{window,document:window.document,IS_REACT_ACT_ENVIRONMENT:true});
window.innerWidth=3840;
window.requestAnimationFrame = fn=>setTimeout(fn,0);
window.cancelAnimationFrame = clearTimeout;
const react=await import('react');
const jsx=await import('react/jsx-runtime');
const dom=await import('react-dom');
const {createRoot}=await import('react-dom/client');
const {act,createElement:h}=react;
let cancel;
function Focusable({children,className,onCancel}) {
    if (onCancel) cancel=onCancel;
    return h('div',{className},children);
}
function DialogButton({children,onClick,disabled,...props}) {
    return h('button',{'aria-label':props['aria-label'],'aria-pressed':props['aria-pressed'],'data-gg-focus':props['data-gg-focus'],onClick,disabled},children);
}
function ToggleField({checked,label,onChange}) {
    return h('button',{onClick:()=>onChange(!checked)},label);
}
const missing=()=>{throw Error('Unexpected native call')};
const ui={DialogButton,Focusable,ToggleField,Navigation:{},afterPatch:missing,createReactTreePatcher:missing,
    findInReactTree:missing, appDetailsClasses:{}};
const disk = new Map();
let chrome=false;const chromeListeners=new Set();
const nativeChrome={get:()=>chrome,subscribe:f=>{chromeListeners.add(f);return()=>chromeListeners.delete(f);},set:value=>{chrome=value;for(const f of chromeListeners)f();}};
const main=document.querySelector('main');
const click=async id=>act(async()=>{
    const el=main.querySelector('[data-gg-focus="'+id+'"]');
    assert.ok(el,id);
    (el.querySelector('button')??el).click();
});
const back=()=>act(async()=>cancel({stopPropagation(){},preventDefault(){}}));
const mode=process.argv[2];
const cycles=mode==='save'?[0]:mode==='restore'?[1]:[0,1];
for (const cycle of cycles) {
    const {start}=createAdapter({react,jsx,dom,ui});
    let Page,closed=false;
    const host=session(disk);
    if(mode) host.profile.storage=globalThis.localStorage;
    const saved=()=>JSON.parse(host.profile.storage.getItem("game-glance.windows.v1.1"));
    const stop=await start({...host,bigPicture:true,cleanSession:true,
        subscribe:()=>()=>{},registerSettings(name,page){Page=page;return ()=>{};}});
    const root=createRoot(main);
    await act(async()=>root.render(h(Page,{close(){closed=true;},nativeChrome})));
    assert.equal(main.querySelector('.gg-menu-panel button')?.getAttribute('data-gg-focus'),'gg:back','Back is the first control in the settings panel');
    const backButton=main.querySelector('[data-gg-focus="gg:back"]');
    assert.equal(backButton.getAttribute('aria-label'),'Back');
    assert.equal(backButton.textContent.trim(),'');
    assert.ok(backButton.querySelector('svg'));
    await click('gg:card:personalize');
    assert.ok(main.textContent.includes('Cover shape'));
    assert.ok(!main.textContent.includes('Minimal Steam menu and header'), 'the bundled companion theme is the only native appearance owner');
    assert.equal(main.querySelector('[data-gg-focus="gg:personalize:nativeChrome"]'),null);
    assert.equal(chrome,false,'legacy appearance preference must not be changed');
    if (!cycle) await click('gg:personalize:coverShape:square');
    assert.equal(saved().coverShape,'square');
    assert.equal(main.querySelector('[data-gg-focus="gg:personalize:coverShape:square"]').getAttribute('aria-pressed'),'true');
    await back();
    await click('gg:card:game-page');
    assert.ok(main.textContent.includes('story progress'));
    await click('gg:game-page:slot:0');
    assert.ok(!main.textContent.includes('ProtonDB'));
    await back();
    await back();
    await click('gg:card:home');
    await click('gg:home:spotlightHome');
    assert.equal(saved().spotlightHome,Boolean(cycle));
    await back();
    await back();
    assert.ok(closed);
    await act(async()=>root.unmount());
    stop();
}
console.log('React settings navigation and persistence passed with simulated controls');
