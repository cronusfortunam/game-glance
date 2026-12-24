import {describe,it,expect,vi} from 'vitest';
import {initializeKeyboardHints} from './millennium/initialInput';
const fixture=(controllers:unknown[]=[])=>{
    const nav={NavigationSource:{Value:{eActivationSourceType:1,nActiveGamepadIndex:undefined as number|undefined}},OnNavigationTypeChange:vi.fn()};
    const store={DoControllerListQuery:vi.fn(async()=>{}),GetControllers:vi.fn(()=>controllers)};
    return {nav,store};
};
describe('initial Windows navigation source',()=>{
    it('sets the native keyboard navigation source after a confirmed empty controller query',async()=>{
        const {nav,store}=fixture();
        expect(await initializeKeyboardHints(nav,store,()=>true)).toBe(true);
        expect(nav.OnNavigationTypeChange).toHaveBeenCalledExactlyOnceWith(2);
    });
    it('uses keyboard hints for the initial mouse source if no controller is connected',async()=>{
        const {nav,store}=fixture();
        nav.NavigationSource.Value={eActivationSourceType:3,nActiveGamepadIndex:-1};
        expect(await initializeKeyboardHints(nav,store,()=>true)).toBe(true);
        expect(nav.OnNavigationTypeChange).toHaveBeenCalledExactlyOnceWith(2);
    });
    it('leaves connected controllers alone',async()=>{
        const {nav,store}=fixture([{nControllerIndex:0}]);
        expect(await initializeKeyboardHints(nav,store,()=>true)).toBe(false);
        expect(nav.OnNavigationTypeChange).not.toHaveBeenCalled();
    });
    it('leaves a failed or unavailable device query alone',async()=>{
        const {nav,store}=fixture();
        store.DoControllerListQuery.mockRejectedValueOnce(Error('unavailable'));
        expect(await initializeKeyboardHints(nav,store,()=>true)).toBe(false);
        expect(await initializeKeyboardHints(nav,undefined,()=>true)).toBe(false);
        expect(nav.OnNavigationTypeChange).not.toHaveBeenCalled();
    });
    it('does not override actual input that arrives during the query',async()=>{
        const {nav,store}=fixture();
        store.DoControllerListQuery.mockImplementationOnce(async()=>{
            nav.NavigationSource.Value={eActivationSourceType:1,nActiveGamepadIndex:0};
        });
        expect(await initializeKeyboardHints(nav,store,()=>true)).toBe(false);
        expect(nav.OnNavigationTypeChange).not.toHaveBeenCalled();
    });
    it('does not alter an already selected source or a closed session',async()=>{
        const {nav,store}=fixture();
        nav.NavigationSource.Value.eActivationSourceType=2;
        expect(await initializeKeyboardHints(nav,store,()=>true)).toBe(false);
        nav.NavigationSource.Value.eActivationSourceType=1;
        expect(await initializeKeyboardHints(nav,store,()=>false)).toBe(false);
        expect(nav.OnNavigationTypeChange).not.toHaveBeenCalled();
    });
});
