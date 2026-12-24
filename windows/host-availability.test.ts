import {it,expect} from 'vitest';
import {parseHTML} from 'linkedom';
import {createElement as h, useEffect, act} from 'react';
import {createRoot} from 'react-dom/client';
import {HostAvailabilityGate,setHostAvailable} from '../src/components/HostAvailability';

it('a mounted surface immediately yields and unmounts without a route change',async()=>{
    const {window,document}=parseHTML('<html><body><main></main></body></html>');
    const oldWindow=globalThis.window,oldDocument=globalThis.document;
    Object.assign(globalThis,{window,document,IS_REACT_ACT_ENVIRONMENT:true});
    const main=document.querySelector('main')!;
    const root=createRoot(main as unknown as Element);
    let unmounted=0;
    function Owned(){useEffect(()=>()=>{unmounted++},[]);return h('div',null,'Game Glance');}
    try {
        setHostAvailable(true);
        await act(async()=>root.render(h(HostAvailabilityGate,{fallback:h('div',null,'Native Steam')},h(Owned))));
        expect(main.textContent).toBe('Game Glance');
        await act(async()=>setHostAvailable(false));
        expect(main.textContent).toBe('Native Steam');
        expect(unmounted).toBe(1);
        await act(async()=>setHostAvailable(true));
        expect(main.textContent).toBe('Game Glance');
    } finally {
        await act(async()=>root.unmount());
        setHostAvailable(true);
        Object.assign(globalThis,{window:oldWindow,document:oldDocument,IS_REACT_ACT_ENVIRONMENT:false});
    }
});
