export function session(storage = new Map()) {
    let owned = false;
    return {
        locks: { async request(name, options, fn) {
            if (owned) return fn(null);
            owned = true;
            try { return await fn({name}); } finally { owned = false; }
        }},
        profile:{account:'1',storage:{
            getItem:key=>storage.get(key) ?? null,
            setItem:(key,value)=>storage.set(key,value)
        }},
        registerSettings:()=>()=>{},
        invalidateRoutes:()=>{}
    };
}
