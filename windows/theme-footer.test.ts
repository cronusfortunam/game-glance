import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {parseHTML} from 'linkedom';
const script=readFileSync(new URL('./theme/game-glance-minimal/menu-views.js',import.meta.url),'utf8');

function fixture(valid=true, cssLoaderActive=false){
    const {window,document}=parseHTML('<html><head><link rel="stylesheet" href="/game-glance-minimal/bigpicture.custom.css"></head><body><main class="BasicUI GamepadMode"><div id="Footer"><div><div id="menu"><span><svg></svg></span><span>MENÚ</span></div><div id="spacer"></div><div id="select"><span><svg></svg></span><span>SELECCIONAR</span></div></div></div></main></body></html>');
    const footer=document.getElementById('Footer')!;
    if(cssLoaderActive){const style=document.createElement('style');style.className='css-loader-style';document.head.appendChild(style);}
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
    it('leaves the native footer unmarked while a CSS Loader theme styles Big Picture',()=>{
        const {footer}=fixture(true,true);
        expect(footer.hasAttribute('data-ggw-footer')).toBe(false);
    });
    it('leaves unfamiliar native layouts unchanged',()=>{
        const {footer}=fixture(false);
        expect(footer.hasAttribute('data-ggw-footer')).toBe(false);
    });
});
it('makes the native full-width footer transparent including its gradient border',()=>{
    const css=readFileSync(new URL('./theme/game-glance-minimal/bigpicture.custom.css',import.meta.url),'utf8');
    const rule=css.match(/#Footer\[data-ggw-footer="true"\]\s*\{([^}]+)\}/)?.[1];
    expect(rule).toMatch(/border-image:\s*none\s*!important/);
    expect(rule).toMatch(/background:\s*transparent\s*!important/);
});

it('preserves the original left/right legend geometry without a surrounding capsule',()=>{
    const css=readFileSync(new URL('./theme/game-glance-minimal/bigpicture.custom.css',import.meta.url),'utf8');
    const rule=css.match(/#Footer > \[data-ggw-footer-row="true"\]\s*\{([^}]+)\}/)?.[1];
    expect(rule).toMatch(/border:\s*0\s*!important/);
    expect(rule).toMatch(/background:\s*transparent\s*!important/);
    expect(rule).toMatch(/backdrop-filter:\s*none\s*!important/);
    expect(rule).not.toMatch(/\b(?:width|flex|margin-inline|padding-inline|justify-content|align-items|gap)\s*:/);
    expect(css).not.toMatch(/\[data-ggw-footer-spacer="true"\]\s*\{[^}]*display:\s*none/);
});

// Scope the entire static sheet as well as dynamic hooks, including native header rules.
it('yields the companion stylesheet when a CSS Loader theme is active',()=>{
    const css=readFileSync(new URL('./theme/game-glance-minimal/bigpicture.custom.css',import.meta.url),'utf8');
    expect(css).toMatch(/@scope\s*\(:root:not\(:has\(style\.css-loader-style\)\)\)\s*\{/);
});
