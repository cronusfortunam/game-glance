import { test, expect } from 'vitest';
import { parseHTML } from 'linkedom';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { InlineSettingsPanel } from './millennium/InlineSettingsPanel';

test('opens native settings inline without a modal or a second window, and Back returns', async()=>{
    const {window}=parseHTML('<html><body><main></main></body></html>');
    const before={window:globalThis.window,document:globalThis.document};
    Object.assign(globalThis,{window,document:window.document,IS_REACT_ACT_ENVIRONMENT:true});
    const main=window.document.querySelector('main')!;
    const root=createRoot(main);
    function Button(props:any){return React.createElement('button',props);}
    function Page({close}:{close():void}) {
        return React.createElement('section',{},'Home / Game Page / Personalize',React.createElement('button',{onClick:close},'Back'));
    }
    try {
        await act(async()=>root.render(React.createElement(InlineSettingsPanel,{Page,Button})));
        expect(main.textContent).toContain('Game Glance settings');
        await act(async()=>main.querySelector('button')!.click());
        expect(main.textContent).toContain('Home / Game Page / Personalize');
        await act(async()=>main.querySelector('button')!.click());
        expect(main.textContent).toContain('Game Glance settings');
    } finally {await act(async()=>root.unmount());Object.assign(globalThis,before);}
});
