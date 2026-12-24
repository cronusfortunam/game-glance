import {useState, type ComponentType, type ReactNode} from 'react';

// The original settings component was designed for a full-screen menu.
// Constrain it to the width of the hub's panel, without touching Steam CSS.
const inlineCss = `
.gg-millennium-panel .gg-settings.gg-menu-native-host{position:relative;inset:auto;width:100%;height:auto;overflow:visible;transform:none;background:transparent}
.gg-millennium-panel .gg-menu{position:relative;left:auto;top:auto;width:100%;height:auto;transform:none;--gg-type-body:14px;--gg-type-label:11px;--gg-type-heading:18px;--gg-weight-body:500;--gg-weight-heading:650;--gg-text-shadow:none;--gg-r-card:8px;--gg-r-panel:10px;--gg-menu-detail-edge:rgba(255,255,255,.13)}
.gg-millennium-panel .gg-menu .gg-menu-panel{position:relative;margin:0;padding:4px 8px 10px;overflow:visible;border:none;background:transparent;box-shadow:none}
.gg-millennium-panel .gg-settings-back-row{position:absolute;left:8px;top:4px;margin:0}
.gg-millennium-panel.gg-millennium-panel .gg-menu-native-host .gg-menu .gg-settings-back-row button.gg-menu-action.DialogButton{width:34px;min-width:34px;height:34px;min-height:34px;padding:0;border:0;background:rgba(255,255,255,.07);border-radius:8px}
.gg-millennium-panel .gg-menu .gg-plugin-crumb{min-height:34px;margin:0 0 6px;padding:0 0 0 44px}
.gg-millennium-panel .gg-menu .gg-plugin-crumb h2{font-size:18px;font-weight:650}
.gg-millennium-panel .gg-menu .gg-plugin-crumb-path>span{font-size:12px}
.gg-millennium-panel .gg-menu .gg-plugin-crumb-path svg{width:14px;height:14px}
.gg-millennium-panel .gg-menu .gg-plugin-rows,.gg-millennium-panel .gg-menu .gg-plugin-list{gap:4px;margin-top:8px}
.gg-millennium-panel .gg-menu .gg-menu-setting{padding:5px 4px;min-height:36px;border-radius:8px}
.gg-millennium-panel .gg-menu .gg-menu-setting-header{margin-bottom:5px}
.gg-millennium-panel .gg-menu .gg-menu-setting [id$="_Description_Description"]{margin-top:2px;line-height:1.35}
.gg-millennium-panel .gg-menu .gg-plugin-note{margin:4px 0 0;line-height:1.35;font-weight:400}
.gg-millennium-panel .gg-menu h3{margin:10px 4px 2px;font-size:12px;letter-spacing:.08em;font-weight:650}
.gg-millennium-panel .gg-menu .gg-menu-grid.gg-plugin-cards,.gg-millennium-panel .gg-menu .gg-plugin-switches{grid-template-columns:1fr;gap:6px;margin-top:6px}
.gg-millennium-panel.gg-millennium-panel .gg-menu-native-host .gg-menu .gg-menu-grid.gg-plugin-cards button.gg-menu-action.DialogButton{height:auto;min-height:40px;padding:8px 12px;flex-direction:row;align-items:center;justify-content:space-between}
.gg-millennium-panel.gg-millennium-panel .gg-menu-native-host .gg-menu button.gg-menu-action.gg-plugin-picker.DialogButton{min-height:40px;padding:6px 10px}
.gg-millennium-panel.gg-millennium-panel .gg-menu-native-host .gg-menu .gg-menu-segmented button.gg-menu-action.DialogButton{min-height:36px;padding:6px}
`;
export function InlineSettingsPanel({Page,Button}: {
    Page?:ComponentType<{close():void}>;
    Button:ComponentType<{disabled?:boolean;onClick():void;children:ReactNode}>;
}) {
    const [opened,setOpened]=useState(false);
    if (!opened || !Page) return <Button disabled={!Page} onClick={()=>setOpened(true)}>Game Glance settings</Button>;
    return <div className="gg-millennium-panel"><style>{inlineCss}</style><Page close={()=>setOpened(false)}/></div>;
}
