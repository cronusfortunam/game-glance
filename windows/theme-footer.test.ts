import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {parseHTML} from 'linkedom';
const script=readFileSync(new URL('./theme/game-glance-minimal/menu-views.js',import.meta.url),'utf8');

function fixture(valid=true){
    const {window,document}=parseHTML('<html><head><link rel="stylesheet" href="/game-glance-minimal/bigpicture.custom.css"></head><body><main class="BasicUI GamepadMode"><div id="Footer"><div><div id="menu"><span><svg></svg></span><span>MENÚ</span></div><div id="spacer"></div><div id="select"><span><svg></svg></span><span>SELECCIONAR</span></div></div></div></main></body></html>');
    const footer=document.getElementById('Footer')!;
    if(!valid)document.getElementById('select')!.firstElementChild!.remove();
    let callback:()=>void=()=>{};
    class Observer { constructor(fn:()=>void){callback=fn;} observe(){} disconnect(){} }
    Object.defineProperty(document,'readyState',{value:'complete'});
    Object.defineProperty(document,'title',{value:'SP BPM'});
    window.getComputedStyle=(el:Element)=>({flexGrow:el.id==='spacer'?'1':'0'}) as CSSStyleDeclaration;
    runInNewContext(script,{window,document,MutationObserver:Observer,setTimeout,clearTimeout});
    return {window,document,footer,callback};
}
describe('Windows companion footer',()=>{
    it('marks confirmed native footer groups without rewriting labels or glyphs',()=>{
        const {document,footer,window}=fixture();
        expect(footer.getAttribute('data-ggw-footer')).toBe('true');
        expect(document.getElementById('menu')!.textContent).toBe('MENÚ');
        expect(document.getElementById('select')!.querySelector('svg')).not.toBeNull();
        expect(document.getElementById('spacer')!.getAttribute('data-ggw-footer-spacer')).toBe('true');
        window.dispatchEvent(new window.Event('pagehide'));
        expect(footer.hasAttribute('data-ggw-footer')).toBe(false);
    });
    it('leaves unfamiliar native layouts unchanged',()=>{
        const {footer}=fixture(false);
        expect(footer.hasAttribute('data-ggw-footer')).toBe(false);
    });
});
