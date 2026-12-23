import {session} from './fixture.mjs';
import {settings} from '../src/data/settings';
import {Settings} from './Settings';
import { expect, test, vi } from 'vitest';
import { start, type Host } from './entry';
import { ready, callable, fetchNoCors } from './bridge';
import { GameHero } from '../src/components/GameHero';
import { HomeGate } from '../src/home/HomeGate';

vi.mock('@decky/ui', async () => {
    vi.stubGlobal('window', { SP_REACT: { __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE: {} } });
    return {
        ...await import('@decky/ui/dist/utils/patcher.js'),
        ...await import('@decky/ui/dist/utils/react/react.js'),
        ...await import('@decky/ui/dist/utils/react/treepatcher.js'),
        Focusable: () => null, Navigation: {}, QuickAccessTab: {},
        appDetailsClasses: { InnerContainer: 'inside' },
    };
});
function fixture() {
    const dispose = vi.fn();
    let apply: Parameters<Host['subscribe']>[0];
    const host: Host = { ...session(), bigPicture: true, cleanSession: true, subscribe(fn) { apply = fn; return dispose; } };
    return { host, dispose, transform: (r: any): any => apply(r) };
}
test('only clean Big Picture sessions, one instance, restart and stale callback', async () => {
    const { host, dispose, transform } = fixture();
    await expect(start({...host, bigPicture:false})).rejects.toThrow();
    await expect(start({...host, cleanSession:false})).rejects.toThrow();
    const stop = await start(host);
    try {
        expect(ready()).toBe(true);
        await expect(start(host)).rejects.toThrow();
        for (const path of ['/store','/friends','/library','/downloads','/settings']) {
            const route = {path};
            expect(transform(route)).toBe(route);
        }
    } finally { stop(); stop(); }
    expect(dispose).toHaveBeenCalledTimes(1);
    expect(ready()).toBe(false);
    const stopAgain = await start(fixture().host);
    const app = {path:'/library/app/:appid', renderFunc:()=>null};
    try { expect(transform(app)).toBe(app); } finally { stopAgain(); }
});
test('Spotlight wraps a memo once and keeps the original fallback', async () => {
    const {host, transform} = fixture();
    const stop = await start(host);
    try {
        const original = { type:'native' };
        const memo = { $$typeof: Symbol.for('react.memo'), type: () => original };
        const child = Object.freeze({ $$typeof: Symbol.for('react.element'), props:{}, type:()=>({type:memo}) });
        const route = Object.freeze({path:'/library/home',children:child});
        const copy = transform(route);
        expect(transform(copy)).toBe(copy);
        expect(transform(route)).toBe(copy);
        const guard = copy.children.type().type.type();
        expect(guard.props.fallback).toBe(original);
        expect(guard.props.children.type).toBe(HomeGate);
        expect(child.type().type.type()).toBe(original);
    } finally { stop(); }
});
test('GameHero precedes Steam controls and retains the external game overview', async () => {
    const {host, transform} = fixture();
    const stop = await start(host);
    try {
        const overview = {appid: 4000000001};
        const props = { overview, details:{} };
        const anchor = {props:{childFocusDisabled:false,navRef:{},children:{props}}};
        const renderFunc = () => ({props:{children:{props, type:()=>({props:{className:'inside',children:[anchor]}})}}});
        const route = Object.freeze({path:'/library/app/:appid',renderFunc});
        const result = transform(route).renderFunc().props.children.type().props.children;
        expect(result).toHaveLength(2);
        expect(result[0].type).toBe(GameHero);
        expect(result[0].props.overview).toBe(overview);
        expect(result[1]).toBe(anchor);
        expect(renderFunc().props.children.type().props.children).toEqual([anchor]);
    } finally { stop(); }
});
test('rollback on subscription failure', async () => {
    await expect(start({...fixture().host,subscribe(){throw Error('missing router');}})).rejects.toThrow('missing router');
    expect(ready()).toBe(false);
});
test('no Linux service, external metadata or cross-session cache', async () => {
    await expect(fetchNoCors()).rejects.toThrow();
    expect(await callable('get_lutris_playtime')('1')).toBeNull();
    await callable('kv_set')('test',1);
    const stop = await start(fixture().host);
    try { expect(await callable('kv_get')('test')).toBeNull(); } finally { stop(); }
});

test('direct Steam memo and nested renderFunc preserve frozen route inputs', async () => {
    const {host, transform} = fixture();
    const stop = await start(host);
    try {
        const native = {};
        const memo = Object.freeze({$$typeof:Symbol.for('react.memo'), type:()=>native});
        const home = Object.freeze({path:'/library/home',children:Object.freeze({
            $$typeof:Symbol.for('react.transitional.element'), type:memo, props:{}
        })});
        expect(transform(home).children.type.type().props.children.type).toBe(HomeGate);
        expect(memo.type()).toBe(native);
        const renderFunc = () => ({props:{children:null}});
        const app = Object.freeze({path:'/library/app/:appid', children:Object.freeze({
            props:Object.freeze({renderFunc})
        })});
        expect(transform(app).children.props.renderFunc).not.toBe(renderFunc);
        expect(app.children.props.renderFunc).toBe(renderFunc);
        const unknown = {path:app.path,children:{props:{}}};
        expect(transform(unknown)).toBe(unknown);
    } finally { stop(); }
});

test('settings page registers and detaches, preferences survive a fresh session per account',async()=>{
    const disk = new Map();
    const detach = vi.fn();
    const registerSettings = vi.fn(()=>detach);
    const invalidateRoutes = vi.fn();
    const host = {...fixture().host,...session(disk),registerSettings,invalidateRoutes};
    const stop = await start(host);
    try {
        expect(registerSettings).toHaveBeenCalledWith('Game Glance',Settings);
        await settings.setCoverShape('square');
        await settings.setPageShading('none');
        await settings.setSpotlightHome(false);
        expect(invalidateRoutes).toHaveBeenCalledTimes(1);
    } finally { stop(); }
    expect(detach).toHaveBeenCalledOnce();
    const other = session(disk);
    other.profile.account = '2';
    const close = await start({...fixture().host,...other});
    expect(settings.get().spotlightHome).toBe(true);
    close();
    const restart = await start({...fixture().host,...session(disk)});
    try {
        expect(settings.get()).toMatchObject({coverShape:'square',pageShading:'none',spotlightHome:false});
        expect(ready(false)).toBe(true);
        await settings.setSpotlightHome(true);
        expect(ready()).toBe(true);
    } finally { restart(); }
});
test('existing owner blocks startup, invalid profile is preserved',async()=>{
    const host = fixture().host;
    const {claim} = await import('./profile');
    const release = await claim(host.locks);
    await expect(start(host)).rejects.toThrow('already running');
    release();
    const disk = new Map([['game-glance.windows.v1.1','{']]);
    await expect(start({...host,...session(disk)})).rejects.toThrow();
    expect([...disk.values()]).toEqual(['{']);
    expect(ready()).toBe(false);
});
test('Home off releases its cached route while Game Info remains live',async()=>{
    const {host,transform}=fixture();
    const stop=await start(host);
    try {
        const route = {path:'/library/home',children:{$$typeof:Symbol.for('react.element'),props:{},type:()=>null}};
        expect(transform(route)).not.toBe(route);
        await settings.setSpotlightHome(false);
        expect(transform(route)).toBe(route);
        const app = {path:'/library/app/:appid',renderFunc:()=>null};
        expect(transform(app)).not.toBe(app);
    } finally {stop();}
});
