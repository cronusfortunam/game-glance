// Shared by the standalone adapter and any future in-process host.
export type Profile = {
    account: string;
    storage: Pick<Storage, 'getItem' | 'setItem'>;
};
export function openProfile({account, storage}: Profile) {
    if (!/^[0-9]{1,20}$/.test(account)) throw Error('Missing Steam profile');
    const key = 'game-glance.windows.v1.' + account;
    const raw = storage.getItem(key);
    const saved = raw === null ? {} : JSON.parse(raw);
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) throw Error('Invalid settings');
    return {
        initial: {
            spotlightHome: true, gameLogo: true,
            infoSlots: {stats:['played','achievements',null], featured:null},
            ...saved,
            enabled:true, autoPreload:false, homeStatusBar:false, homeExpandedControls:false,
            chromeEveryPage:false, playerCountPill:false, wishlistDeals:false,
            libraryPage:false, mediaPage:false, mediaPageChosen:true,
            storagePage:false, downloadsPage:false, settingsPage:false
        },
        save(value: unknown) { storage.setItem(key, JSON.stringify(value)); }
    };
}

// One lease for both loader editions across same-origin windows and bundles.
export function claim(locks: Pick<LockManager,'request'>): Promise<() => void> {
    return new Promise((resolve,reject) => {
        locks.request('game-glance.windows.runtime', {ifAvailable:true}, lock => {
            if (!lock) throw Error('Game Glance already running');
            return new Promise<void>(release => resolve(release));
        }).catch(reject);
    });
}
