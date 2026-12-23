import {bind} from './scope.mjs';
import {verify} from './verify.mjs';
import assert from 'node:assert/strict';

// Load pinned React packages, their bundler helper and three UI declarations.
// Nothing from Steam's app initialization, routing or native APIs is executed.
const chunks = verify(process.argv[2]);
const uri = text=>'data:text/javascript;base64,'+Buffer.from(text).toString('base64');
const helper = uri(chunks.f025431ab0);
const rewrite = source => source.replace('./chunk~f025431ab0.js?contenthash=C8f2gWku',helper);
const core = chunks['3126832f23'];
const end = core.indexOf('function die(');
assert.ok(end>0 && end<12000);
const mod = await import(uri(rewrite(core.slice(0,end))+'export {require_react,require_react_dom};'));
const react = mod.require_react();
const dom = mod.require_react_dom();
const jsx = (await import(uri(rewrite(chunks['9302435e81'])))).t();
assert.equal(react.version,'19.1.1');
assert.equal(dom.version,react.version);
assert.equal(typeof dom.createPortal,'function');
assert.equal(react.Fragment,jsx.Fragment);
const home = react.memo(function NativeFixture(){ return null; });
const view = jsx.jsx(home,{});
assert.ok(react.isValidElement(view));
assert.equal(view.type,home);
console.log('PASS pinned Steam React, ReactDOM and JSX',react.version);

// Resolve the three original component definitions without initializing the Steam app.
// Missing Steam hooks are intentionally unbound. Creating elements is safe, rendering
// these controls requires the actual FocusNav, dialogs, services and CEF context.
const controls = chunks['1fa4b8f2ff'];
const focus = chunks['6780060d19'];
function between(src,first,last) {
    const start = src.indexOf(first);
    const end = src.indexOf(last,start+first.length);
    assert.ok(start>=0 && end>start && end-start<3000, 'Unknown declaration');
    return src.slice(start,end);
}
const button=between(controls,'ca=U.forwardRef(',',la=U.forwardRef(');
const toggle=between(controls,'ya=U.forwardRef(',',ba=class');
const panel=between(focus,'function zh(e){let{"flow-children":','function Bh(');
const {getControls}=await import(uri('export function getControls(U,q){'+panel+
    '; const '+button+','+toggle+';return {B:zh,W:ca,fo:ya}}'));
const source=chunks['5ad53110ba'];
const classes={};
for(const name of ['Mdr','Idr','fhn','phn','ghn','_hn','yhn','bhn','tM','bM']) {
    const match=source.match(new RegExp('(?:var |,)'+name+'=`([A-Za-z0-9_-]+)`'));
    assert.ok(match,name);
    classes[name]=match[1];
}
const scope = {...classes,...getControls(react,jsx),q:react,Y:jsx,Pf:dom,
    eM:{TopCapsule:classes.tM,BoxSizer:classes.bM}};
const bound=bind(scope);
for (const component of [bound.ui.Focusable,bound.ui.DialogButton,bound.ui.ToggleField]) {
    const el=jsx.jsx(component,{});
    assert.ok(react.isValidElement(el) && el.type===component);
}
assert.ok(source.includes('className:Mdr,children:['));
assert.ok(source.includes('className:Idr,childFocusDisabled:'));
assert.ok(source.includes('className:fhn,onFocusWithin:'));
assert.throws(()=>bind({...scope,B:null}));
console.log('PASS native component identities, element creation and Game Info anchors');
