// A binding table for one verified Vite graph. No global scanning or second React.
export function bind(scope) {
    const {q:react,Y:jsx,Pf:dom,B:Focusable,W:DialogButton,fo:ToggleField} = scope;
    if (react?.version !== '19.1.1' || dom?.version !== react.version ||
        typeof dom.createPortal !== 'function' || jsx?.Fragment !== react.Fragment ||
        !react.isValidElement(jsx.jsx('div',{}))) throw Error('Incompatible React runtime');
    if (typeof Focusable !== 'function' ||
        ![DialogButton, ToggleField].every(x=>x?.$$typeof===Symbol.for('react.forward_ref') && typeof x.render==='function'))
        throw Error('Native input controls unavailable');
    const {Mdr,Idr,fhn,phn,ghn,_hn,yhn,bhn,eM} = scope;
    if (![Mdr,Idr,fhn,phn,ghn,_hn,yhn,bhn,eM?.TopCapsule,eM?.BoxSizer].every(x=>typeof x==='string' && x.length))
        throw Error('Incomplete Game Info class bindings');
    const root = {AppDetailsRoot:phn, AppDetailsContainer:fhn, PlaySection:ghn,
        ActionRow:_hn,ActionButtonAndStatusPanel:yhn,AppButtons:bhn};
    const ui = {
        Focusable, DialogButton, ToggleField, GamepadButton:{DIR_UP:9}, appDetailsHeaderClasses:eM,
        appDetailsClasses:{InnerContainer:Mdr, AppDetailsOverviewPanel:Idr},
        findClassModule:test=>[root,eM].find(test),
        Navigation:{
            Navigate(path) { return scope.navigate(path); },
            NavigateToSteamWeb(url) { return scope.HVt().SteamWeb(url); },
            NavigateToExternalWeb(url) { return scope.HVt().ExternalWeb(url); }
        }
    };
    return {react,jsx,dom,ui};
}

// Walk React children only. Never traverse the owner, fibers or the app store.
export function findInReactTree(root, test) {
    const pending = [root], visited = new Set();
    while (pending.length && visited.size < 4096) {
        const node = pending.pop();
        if (!node || typeof node !== 'object' || visited.has(node)) continue;
        visited.add(node);
        if (test(node)) return node;
        if (Array.isArray(node)) {
            for(let i=node.length-1;i>=0;i--) pending.push(node[i]);
        } else pending.push(node.children,node.props);
    }
}

// One-step tree patch used by upstream gamePage. Each render owns its app data.
// Copy the memo descriptor, never mutate an observer shared by multiple games.
export function createReactTreePatcher(steps, after) {
    if (steps.length !== 1) throw Error('Unsupported render path');
    return (_, tree) => {
        const target = steps[0](tree);
        if (!target || tree?.props?.children !== target) return tree;
        const type = target.type;
        const memo = type?.$$typeof === Symbol.for('react.memo');
        const original = memo ? type.type : type;
        if (typeof original !== 'function' || original.prototype?.isReactComponent) return tree;
        const wrapped = function(...args) {
            const native = original.apply(this,args);
            try { return after(args,native); } catch { return native; }
        };
        const child = {...target,type:memo ? {...type,type:wrapped} : wrapped};
        return {...tree,props:{...tree.props,children:child}};
    };
}
