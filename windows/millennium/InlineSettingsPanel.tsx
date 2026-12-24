import {useState, type ComponentType, type ReactNode} from 'react';

// The original settings component was designed for a full-screen menu.
// Constrain it to the width of the hub's panel, without touching Steam CSS.
const inlineCss = `
.gg-millennium-panel .gg-settings.gg-menu-native-host{position:relative;inset:auto;width:100%;height:auto;overflow:visible;transform:none;background:transparent}
.gg-millennium-panel .gg-menu{position:relative;left:auto;top:auto;width:100%;height:auto;transform:none}
.gg-millennium-panel .gg-menu .gg-menu-panel{margin:0;padding:12px;overflow:visible}
.gg-millennium-panel .gg-menu .gg-menu-grid.gg-plugin-cards,.gg-millennium-panel .gg-menu .gg-plugin-switches{grid-template-columns:1fr}
`;
export function InlineSettingsPanel({Page,Button}: {
    Page?:ComponentType<{close():void}>;
    Button:ComponentType<{disabled?:boolean;onClick():void;children:ReactNode}>;
}) {
    const [opened,setOpened]=useState(false);
    if (!opened || !Page) return <Button disabled={!Page} onClick={()=>setOpened(true)}>Game Glance settings</Button>;
    return <div className="gg-millennium-panel"><style>{inlineCss}</style><Page close={()=>setOpened(false)}/></div>;
}
