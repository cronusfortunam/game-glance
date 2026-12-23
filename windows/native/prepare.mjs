import {verify} from './verify.mjs';

// Produce a candidate in memory only. There is deliberately no filesystem writer.
// Scope names here are private to the six fingerprinted chunks, never globals.
export function prepare(root) {
    const source=verify(root)['5ad53110ba'];
    const marker='Tyi=q.memo(function(){return';
    const home='(0,Y.jsx)(f2,{path:Z.Library.Home(),children:(0,Y.jsx)(M8r,{})})';
    const game='(0,Y.jsx)(f2,{path:Z.Library.App.Root(),children:(0,Y.jsx)(dti,{renderFunc:Dyi})})';
    for (const token of [marker,home,game]) {
        if (source.split(token).length !== 2) throw Error('Ambiguous route');
    }
    if (source.includes('ggLabHost')) throw Error('Already attached');
    // Keep the original route constructor and pass fresh, local props only.
    // Preserve the outer JSX element type for Steam's route matching.
    const wrap = literal => '(0,Y.jsx)(f2,ggLabHost.transform('+literal.slice('(0,Y.jsx)(f2,'.length,-1)+'))';
    const start = 'Tyi=q.memo(function(){ggLabHost.useRoutes(jk());return';
    const candidate=source.replace(marker,()=>start)
        .replace(home,()=>wrap(home)).replace(game,()=>wrap(game));
    const bindings='()=>({q,Y,Pf,B,W,fo,Mdr,Idr,fhn,phn,ghn,_hn,yhn,bhn,eM,HVt,app:G7()})';
    return 'import {createHost as ggLabCreate} from "./gg-host.mjs";\n'+
        'import {environment as ggLabEnv} from "./gg-environment.mjs";\n'+
        'const ggLabHost=ggLabCreate('+bindings+',ggLabEnv);\n'+candidate;
}
