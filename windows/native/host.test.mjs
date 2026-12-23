import test from 'node:test';
import assert from 'node:assert/strict';
import * as React from 'react';
import * as jsx from 'react/jsx-runtime';
import * as dom from 'react-dom';
import {parseHTML} from 'linkedom';
import {session} from '../fixture.mjs';
import {makeBindings} from '../../dist/gg-native.mjs';
import {createHost} from '../../dist/gg-host.mjs';
import {createAdapter} from '../../dist/windows-lab.mjs';

const {window}=parseHTML('<html><body><main></main></body></html>');
window.document.styleSheets=[];
window.innerWidth=3840;
window.innerHeight=2160;
window.requestAnimationFrame=fn=>setTimeout(fn,10);
window.cancelAnimationFrame=clearTimeout;
window.ResizeObserver=class {observe(){} disconnect(){}};
window.IntersectionObserver=window.ResizeObserver;
window.getComputedStyle=el=>el.style;
const memory=session();
Object.assign(globalThis,{MutationObserver:window.MutationObserver,window,document:window.document,IS_REACT_ACT_ENVIRONMENT:true});
window.isSecureContext=true;
window.localStorage=memory.profile.storage;
Object.defineProperty(globalThis.navigator,'locks',{value:memory.locks,configurable:true});
const {createRoot}=await import('react-dom/client');
const field=React.forwardRef((props,ref)=>jsx.jsx('button',{ref,children:props.label}));
const scope={q:React,Pf:dom,Y:jsx,B:({children})=>jsx.jsx('div',{children}),W:field,fo:field,Mdr:'inner',Idr:'overview',
    phn:'root',ghn:'play',fhn:'tabs',_hn:'action',yhn:'panel',bhn:'buttons',
    eM:{TopCapsule:'top',BoxSizer:'logo'},app:{BHasCurrentUser:()=>true,GetCurrentUser:()=>({strSteamID:'123'})}};
const lab={isolated:true,cleanSession:true,registerSettings(name,page){
    assert.equal(name,'Game Glance');
    assert.equal(typeof page,'function');
    this.attached=true;return ()=>{this.attached=false;};
}};
const home=Object.freeze({path:'/library/home',children:jsx.jsx(React.memo(()=>null),{})});
test('loader activation, route identity, app-specific GameHero, detach',async()=>{
    const host=createHost(()=>scope,lab);
    const root=createRoot(document.querySelector('main'));
    function Routes() {host.useRoutes(()=>{});return null;}
    await React.act(async()=>{root.render(jsx.jsx(Routes,{}));});
    try {
        assert.ok(lab.attached);
        const view=host.transform(home);
        assert.notEqual(view.children.type,home.children.type);
        const guard=view.children.type.type();
        assert.equal(guard.props.children.type.name,'HomeGate');
        for(const path of ['/downloads','/library','/overlay','/friends','/store']) {
            const route={path};
            assert.equal(host.transform(route),route);
        }
        const Details=React.memo(props=>jsx.jsx('div',{className:'inner',children:[
            jsx.jsx('div',{navRef:{},childFocusDisabled:false,children:jsx.jsx('div',props)})
        ]}));
        const native=(overview,details)=>jsx.jsx('div',{children:jsx.jsx(Details,{overview,details})});
        const app={path:'/library/app/:appid',children:jsx.jsx('div',{renderFunc:native})};
        const render=host.transform(app).children.props.renderFunc;
        for (const appid of [12,4000000001]) {
            const node=render({appid},{}).props.children;
            const [hero,controls]=node.type.type(node.props).props.children;
            assert.equal(hero.type.name,'GameHero');
            assert.equal(hero.props.overview.appid,appid);
            assert.ok(controls.props.navRef);
        }
        assert.equal(app.children.props.renderFunc,native);
        lab.cleanSession=false;
        assert.equal(host.transform(home),home);
    } finally {await React.act(async()=>root.unmount());}
    assert.equal(lab.attached,false);
    assert.equal(host.transform(home),home);
});
test('incomplete bindings fail before startup',()=>{
    assert.throws(()=>makeBindings({...scope,fo:undefined}));
    assert.throws(()=>makeBindings({...scope,Idr:undefined}));
    assert.throws(()=>makeBindings({...scope,Pf:{}}));
    assert.equal(typeof createAdapter(makeBindings(scope)).startStandalone,'function');
});

test('original Spotlight and GameHero mount under the lab renderer',async()=>{
    const api=createAdapter(makeBindings(scope));
    let transform;
    const stop=await api.start({...session(),bigPicture:true,cleanSession:true,
        subscribe(fn){transform=fn;return ()=>{};}});
    const main=document.querySelector('main');
    const root=createRoot(main);
    try {
        await React.act(async()=>{root.render(transform(home).children);});
        assert.ok(main.querySelector('.gh-root'),'Spotlight fallback triggered');
        const native=props=>jsx.jsx('div',{className:'inner',children:[
            jsx.jsx(scope.B,{navRef:{},childFocusDisabled:false,children:jsx.jsx(()=>null,props)},'play')
        ]});
        const app=transform({path:'/library/app/:appid',
            renderFunc:(overview,details)=>jsx.jsx('div',{children:jsx.jsx(native,{overview,details})})});
        await React.act(async()=>{root.render(app.renderFunc({appid:12,display_name:'Fixture',app_type:1},{}));});
        assert.ok(main.querySelector('.gg-hero'),'GameHero fallback triggered');
    } finally {
        await React.act(async()=>root.unmount());
        stop();
    }
});

test('conflicts prevent preparation without changing files', async()=>{
    const {plan}=await import('./plan.mjs');
    const {inventory}=await import('./inventory.mjs');
    const fs=await import('node:fs');
    const {join}=await import('node:path');
    const {tmpdir}=await import('node:os');
    const root=fs.mkdtempSync(join(tmpdir(),'glance-conflict-'));
    try {
        fs.mkdirSync(join(root,'steamui'));
        fs.writeFileSync(join(root,'steam.exe'),'placeholder');
        assert.throws(()=>plan(root,{}),/Unverified/);
        for(const dir of ['millennium/plugins/NativeGameLinkForSteam','millennium/themes/float-yetibox-bpm']) {
            fs.mkdirSync(join(root,dir),{recursive:true});
        }
        const before=fs.readdirSync(root,{recursive:true});
        assert.deepEqual(inventory(root).sort(),['Float','Millennium','NativeGameLink']);
        assert.throws(()=>plan(root,lab),/Millennium/);
        assert.deepEqual(fs.readdirSync(root,{recursive:true}),before);
    } finally {fs.rmSync(root,{recursive:true,force:true});}
});

test('unverified or duplicate sessions cannot activate the lab',async()=>{
    const env=await import('../../dist/gg-environment.mjs');
    assert.equal(env.environment,undefined);
    assert.throws(()=>env.configure({cleanSession:true}));
    const disposable={...lab,cleanSession:true};
    env.configure(disposable);
    assert.equal(env.environment,disposable);
    assert.throws(()=>env.configure(disposable));
});
