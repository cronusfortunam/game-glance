// Imported by the scoped lab build only. A host must explicitly provide
// its verified session before the Big Picture route module is evaluated.
export let environment;
export function configure(session) {
    if(environment || session?.isolated!==true || session.cleanSession!==true ||
        typeof session.registerSettings!=='function') throw Error('Unverified or duplicate host');
    environment=session;
}
