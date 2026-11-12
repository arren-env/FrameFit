export const STAGE_BG = '#262626';

// Drop shadow under the drawn body, in unscaled px. The stage fit leaves room for its reach.
export const BODY_SHADOW = { y: 12, blur: 24 };

export const CSS = `
:host{all:initial;font:14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#e8e8e8}
button,input,select,textarea{font:inherit}
*{box-sizing:border-box}
[hidden]{display:none!important}
.stage{position:fixed;inset:0;background:${STAGE_BG};color:#e8e8e8;font:inherit;display:flex;align-items:center;justify-content:center;overflow:hidden}
.fit{position:relative;flex:none;transition:width .42s cubic-bezier(.22,.8,.28,1),height .42s cubic-bezier(.22,.8,.28,1)}
.device{position:absolute;left:0;top:0;transform-origin:0 0;transition:transform .42s cubic-bezier(.22,.8,.28,1)}
.device.turning{animation:ff-turn .46s cubic-bezier(.22,.8,.28,1)}
@keyframes ff-turn{0%{filter:brightness(1)}35%{filter:brightness(.86)}100%{filter:brightness(1)}}
.chrome.collapsed{margin-top:-56px}
.gesture{position:relative;z-index:1}
@keyframes ff-bar-hide{from{transform:translateY(56px)}}
@keyframes ff-bar-show{from{transform:translateY(-56px)}}
.screen.bars-hide .chrome,.screen.bars-hide iframe{animation:ff-bar-hide 200ms ease-out}
.screen.bars-show .chrome,.screen.bars-show iframe{animation:ff-bar-show 200ms ease-out}
.screen.booting iframe{animation:ff-on .5s cubic-bezier(.16,.84,.32,1) both}
@keyframes ff-on{0%{opacity:0;filter:brightness(2.2)}45%{opacity:1;filter:brightness(1.35)}100%{opacity:1;filter:brightness(1)}}
.device>svg{position:absolute;left:0;top:0;display:block;overflow:visible}
svg.body{filter:drop-shadow(0 ${BODY_SHADOW.y}px ${BODY_SHADOW.blur}px rgba(0,0,0,.45))}
svg.cutouts{z-index:2;pointer-events:none}
.device>.screen{position:absolute;z-index:1;isolation:isolate;background:var(--page-bg,#fff);overflow:hidden;display:flex;flex-direction:column}
.status{flex:none;display:flex;align-items:center;justify-content:space-between;position:relative;z-index:2;color:var(--bar-fg,#000);background:var(--bar-bg,#fff);font-variant-numeric:tabular-nums}
.status .r,.status .l{display:flex;gap:.33em;align-items:center}
.status .sg{display:block;flex:none;overflow:visible}
.knock{fill:var(--bar-bg,#fff);font-family:Roboto,"Google Sans","Segoe UI",system-ui,sans-serif;letter-spacing:-.02em}
.status.ios{padding:0 30px 0 42px;font:600 17px/1 -apple-system,"SF Pro Text",system-ui,sans-serif}
.status.ios .clock{letter-spacing:-.01em}
.status.ios.home{padding:0 12px}
.status.ipad{padding:0 20px;font:600 13px/1 -apple-system,"SF Pro Text",system-ui,sans-serif}
.status.ipad .l{gap:8px}
.status.ipad .r{gap:5px}
.status.ipad .date{font-weight:500}
.status.android{padding:0 22px;font:500 14px/1 Roboto,"Google Sans","Segoe UI",system-ui,sans-serif}
.status.android .r{gap:5px}
.status.android.samsung .clock{font-weight:600}
.device[data-family$=hole-left] .status.android{padding-left:52px}
iframe{border:0;display:block;flex:none;background:var(--page-bg,#fff)}
.safari{position:absolute;left:14px;right:14px;bottom:26px;display:flex;gap:8px;align-items:center;z-index:3;pointer-events:none}
.safari>*{pointer-events:auto}
.safari.compact{left:50%;right:auto;width:min(420px,calc(100% - 28px));transform:translateX(-50%);bottom:12px}
.glass{background:rgba(250,250,252,.72);backdrop-filter:blur(20px) saturate(1.6);-webkit-backdrop-filter:blur(20px) saturate(1.6);box-shadow:0 0 0 .5px rgba(0,0,0,.12),0 6px 18px rgba(0,0,0,.14);color:#111}
.screen[data-page-fg=light] .glass{background:rgba(38,38,42,.72);box-shadow:0 0 0 .5px rgba(255,255,255,.16),0 6px 18px rgba(0,0,0,.45);color:#f2f2f7}
.safari .btn{width:46px;height:46px;border-radius:23px;border:0;padding:0;display:flex;align-items:center;justify-content:center;flex:none;cursor:pointer}
.safari .btn[aria-disabled=true]{cursor:default}
.safari .url{flex:1;min-width:0;height:46px;border-radius:23px;display:flex;align-items:center;justify-content:center;gap:8px;padding:0 14px;font:500 15px -apple-system,system-ui,sans-serif}
.safari.compact .btn,.safari.compact .url{height:38px;border-radius:19px}
.safari.compact .btn{width:38px}
.safari{transition:transform 250ms ease-out}
.safari .btn{transition:width 250ms ease-out,opacity 250ms ease-out}
.safari .url{width:100%;flex:0 1 auto;transition:width 250ms ease-out,height 250ms ease-out,opacity 250ms ease-out}
.safari .url .lines,.safari .reload{transition:width 250ms ease-out,opacity 250ms ease-out}
.safari.collapsed{justify-content:center;gap:0;transform:translateY(18px)}
.safari.compact.collapsed{transform:translate(-50%,4px)}
.safari.collapsed .btn{width:0;opacity:0;pointer-events:none}
.safari.collapsed .url{width:60%;height:30px;gap:0;padding:0 10px;font-size:12px;cursor:pointer}
.safari.collapsed .url .lines,.safari.collapsed .reload{width:0;opacity:0;pointer-events:none}
.home-ind{transition:opacity 250ms ease-out}
.safari.duo{left:12px;right:12px;bottom:14px}
.safari.duo .btn{display:none}
.safari.duo .url{height:36px;border-radius:18px}
.safari.duo.collapsed{transform:none}
.safari.duo-open{width:min(520px,calc(100% - 28px));bottom:22px}
.duo-base{flex:none;background:var(--bar-bg,#fff)}
.duo-rail{position:absolute;top:0;bottom:0;right:0;width:84px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:12px;padding:78px 0 18px;background:var(--bar-bg,#fff);color:var(--bar-fg,#000);z-index:3}
.duo-rail.left{right:auto;left:0;padding-top:80px} /* turned, the camera sits ~42px down the column */
.duo-rail .duo-status{display:flex;flex-direction:column;align-items:center;gap:7px;margin-bottom:6px;font:600 17px/1 -apple-system,"SF Pro Text",system-ui,sans-serif;font-variant-numeric:tabular-nums}
.duo-rail .duo-ring{display:block;flex:none;width:36px;height:36px}
.duo-rail .grow{flex:1}
.duo-rail .btn{width:48px;height:48px;border-radius:24px;border:0;padding:0;display:flex;align-items:center;justify-content:center;flex:none;cursor:pointer}
.duo-rail .btn[aria-disabled=true]{cursor:default}
.duo-rail .duo-foot{flex:none;display:flex;flex-direction:column;align-items:center;gap:2px;padding:2px 0;border-radius:26px}
.duo-rail .duo-foot .btn{background:none;color:inherit}
.home-ind.collapsed{opacity:0}
.legacy{--tint:#007aff;--field:rgba(118,118,128,.12);flex:none;box-sizing:border-box;display:flex;flex-direction:column;overflow:hidden;position:relative;z-index:3;background:rgba(249,249,249,.94);backdrop-filter:blur(20px) saturate(1.8);-webkit-backdrop-filter:blur(20px) saturate(1.8);box-shadow:inset 0 .5px 0 rgba(0,0,0,.22);color:#000;font:400 16px -apple-system,"SF Pro Text",system-ui,sans-serif}
.screen[data-scheme=dark] .legacy{--tint:#0a84ff;--field:rgba(118,118,128,.24);background:rgba(28,28,30,.94);box-shadow:inset 0 .5px 0 rgba(255,255,255,.15);color:#fff}
.legacy .field{flex:none;height:39px;margin:9px 12px 7px;border-radius:10px;background:var(--field);display:flex;align-items:center;gap:8px;padding:0 10px;transition:height 250ms ease-out,margin 250ms ease-out,background-color 250ms ease-out,font-size 250ms ease-out}
.legacy .host{flex:1}
.legacy .aa{flex:none;font-weight:600;font-size:17px;letter-spacing:-.02em;transition:opacity 250ms ease-out}
.legacy .aa small{font-size:12px}
.legacy .reload{transition:opacity 250ms ease-out}
.legacy .lrow{flex:none;height:44px;display:flex;align-items:center;justify-content:space-around;padding:0 8px;transition:opacity 250ms ease-out}
.legacy .tb{width:44px;height:44px;border:0;padding:0;background:none;color:var(--tint);display:flex;align-items:center;justify-content:center;cursor:pointer;flex:none}
.legacy .tb:disabled{cursor:default}
.legacy.collapsed .field{height:20px;margin:3px 12px 3px;background:transparent;font-size:13px;cursor:pointer}
.legacy.collapsed .aa,.legacy.collapsed .reload,.legacy.collapsed .lrow{opacity:0;pointer-events:none}
.legacy.land{flex-direction:row;align-items:center;gap:2px;padding:0 10px}
.legacy.land .lrow{display:contents}
.legacy.land .field{flex:1;min-width:0;margin:0 8px;height:36px}
.legacy.land .tb:nth-child(1){order:-2}.legacy.land .tb:nth-child(2){order:-1}
.legacy.land.collapsed{box-shadow:none}
.legacy~.home-ind{background:#000}
.screen[data-scheme=dark] .legacy~.home-ind{background:#fff}
.device.frameless>svg{display:none}
.device.frameless>.screen{box-shadow:0 0 0 1px rgba(255,255,255,.14),0 14px 36px rgba(0,0,0,.45)}
.stage.shooting .fit,.stage.shooting .device{transition:none}
.stage.shooting svg.body{filter:none}
.stage.shot-screen svg.cutouts{visibility:hidden}
@media (prefers-reduced-motion:reduce){.legacy .field,.legacy .aa,.legacy .reload,.legacy .lrow,.safari,.safari .btn,.safari .url,.safari .url .lines,.safari .reload,.home-ind,.fit,.device,.screen{transition:none}.device.turning,.screen.booting iframe,.screen.bars-hide .chrome,.screen.bars-hide iframe,.screen.bars-show .chrome,.screen.bars-show iframe{animation:none}}
.host{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:center;outline:none;cursor:text;border-radius:8px;min-width:2ch}
.host:focus{background:rgba(255,255,255,.55);padding:0 6px}
.safari .host{flex:1}
.reload{background:none;border:0;color:inherit;cursor:pointer;padding:0;display:flex;flex:none}
.home-ind{position:absolute;left:50%;bottom:8px;width:140px;height:5px;margin-left:-70px;border-radius:3px;background:var(--page-fg,#000);z-index:4;pointer-events:none}
.chrome{flex:none;height:56px;display:flex;align-items:center;gap:10px;padding:0 12px;background:var(--bar-bg,#fff);border-bottom:1px solid var(--bar-line,#e3e3e3);font:15px Roboto,"Segoe UI",system-ui,sans-serif;color:var(--bar-fg,#1f1f1f)}
.chrome .ico,.ipad-bar .ico{background:none;border:0;color:inherit;padding:0;width:32px;height:32px;display:flex;align-items:center;justify-content:center;cursor:pointer;flex:none}
.chrome .ico[aria-disabled=true]{cursor:default}
.chrome .omni{flex:1;min-width:0;height:40px;border-radius:20px;background:var(--omni-bg,#eef1f6);display:flex;align-items:center;gap:8px;padding:0 14px}
.chrome .omni .host{flex:1;text-align:left}
.chrome .tabs{width:20px;height:20px;border:2px solid currentColor;border-radius:4px;font-size:11px;display:grid;place-items:center;font-weight:600;flex:none}
.menubar{flex:none;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0 12px;background:#f3f3f4;color:#111;font:500 13px/1 -apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",system-ui,sans-serif;white-space:nowrap;overflow:hidden}
.screen[data-scheme=dark] .menubar{background:#2b2b2d;color:#f2f2f2}
.menubar .menus,.menubar .r{display:flex;align-items:center;overflow:hidden;max-width:calc(43% - 12px)}
.menubar .menus{column-gap:19px;row-gap:40px;flex-wrap:wrap;height:15px;line-height:15px} /* a menu that does not fit wraps out of sight, never cut mid-word */
.menubar .app{font-weight:700}
.menubar .r{gap:14px}
.gesture{flex:none;height:24px;background:var(--page-bg,#fff);display:flex;align-items:center;justify-content:center}
.gesture button{width:140px;height:24px;background:none;border:0;padding:0;display:grid;place-items:center;cursor:pointer}
.gesture i{width:108px;height:4px;border-radius:2px;background:var(--page-fg,#000);opacity:.85}
.frame-fail{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;background:#f4f5f7;color:#222;text-align:center}
.frame-fail p{margin:0;max-width:26ch}
.frame-fail button{border:0;border-radius:8px;background:#2f8cf0;color:#fff;padding:8px 14px;cursor:pointer}
.frame-fail button:not(.primary){background:transparent;color:#2f6feb;box-shadow:inset 0 0 0 1px #c9d6f2}
.frame-fail button.primary+button{margin-top:-4px}
.sw-notice{position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:6;display:flex;align-items:center;gap:10px;max-width:min(560px,calc(100vw - 120px));background:#1c1c1c;color:#fff;border-radius:10px;padding:10px 10px 10px 14px;font-size:13px;line-height:1.4;box-shadow:0 8px 24px rgba(0,0,0,.35)}
.sw-notice[hidden]{display:none}
.sw-notice p{margin:0}
.sw-notice button{flex:none;border:0;border-radius:7px;padding:6px 10px;font:inherit;cursor:pointer}
.sw-notice .go{background:#2f6feb;color:#fff}
.sw-notice .x{background:transparent;color:#bbb;padding:6px 8px}
.sw-notice button:focus-visible{outline:2px solid #8ab4ff;outline-offset:2px}
.toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%) translateY(12px);background:#1c1c1c;color:#fff;border-radius:8px;padding:10px 14px;font-size:13px;box-shadow:0 8px 24px rgba(0,0,0,.35);opacity:0;pointer-events:none;transition:opacity .2s ease,transform .2s ease;z-index:6}
.toast.show{opacity:1;transform:translateX(-50%) translateY(0)}
.ipad-bar{flex:none;height:50px;display:flex;align-items:center;gap:6px;padding:0 14px;background:#f4f5f7;border-bottom:1px solid #dcdde0;color:#111;font:500 15px -apple-system,system-ui,sans-serif}
.ipad-bar .url{flex:1;max-width:420px;margin:0 auto;height:34px;border-radius:10px;background:rgba(120,120,128,.14);display:flex;align-items:center;justify-content:center;gap:10px;padding:0 12px;min-width:0}
.ipad-bar .url .host{flex:1}
.navbar{position:fixed;left:14px;right:80px;top:12px;height:36px;display:flex;align-items:center;gap:4px;z-index:4}
.navbar[hidden]{display:none}
.navbar .ico{width:34px;height:34px;border:0;border-radius:8px;background:transparent;color:#bdbdbd;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;flex:none}
.navbar .ico:hover{color:#fff;background:rgba(255,255,255,.08)}
.navbar .ico:focus-visible{outline:2px solid #4aa3ff;outline-offset:2px}
.navbar .field{flex:1;min-width:0;max-width:720px;height:34px;margin-left:6px;border-radius:17px;background:#353535;display:flex;align-items:center;padding:0 16px;color:#e8e8e8;font:14px system-ui,-apple-system,"Segoe UI",sans-serif}
.navbar .host{flex:1;text-align:left;cursor:text}
.navbar .host:focus{background:none;padding:0}
.navbar .field:focus-within{box-shadow:0 0 0 2px #4aa3ff}
.tools{position:fixed;right:14px;top:60px;bottom:14px;width:46px;display:flex;flex-direction:column;gap:6px;align-items:center}
.tools button{width:46px;height:46px;border:0;border-radius:6px;background:transparent;color:#bdbdbd;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0}
.tools button:hover:not(:disabled){color:#fff;background:rgba(255,255,255,.08)}
.tools button:disabled{opacity:.35;cursor:default}
.tools button:focus-visible,.safari button:focus-visible,.legacy button:focus-visible,.legacy .field:focus-visible,.duo-rail button:focus-visible,.chrome button:focus-visible,.ipad-bar button:focus-visible,.gesture button:focus-visible,.opt:focus-visible{outline:2px solid #4aa3ff;outline-offset:2px}
.tools button.on{background:#2f8cf0;color:#fff}
.tools hr{width:40px;border:0;border-top:1px solid #555;margin:2px 0}
.popover{position:fixed;right:70px;top:60px;background:#fff;color:#333;border-radius:6px;padding:14px 16px;box-shadow:0 10px 40px rgba(0,0,0,.5);font-size:13px}
.popover.info{width:min(360px,calc(100vw - 100px));max-height:calc(100vh - 80px);overflow:auto}
.popover.zoom{display:flex;flex-direction:column;gap:2px;min-width:120px}
.popover.shot{display:flex;flex-direction:column;gap:2px;min-width:200px;padding:8px}
.popover.shot hr{width:100%;border:0;border-top:1px solid #e3e3e3;margin:4px 0}
.opt.check{position:relative;padding-left:30px}
.opt.check::before{content:'';position:absolute;left:10px;top:50%;width:12px;height:12px;margin-top:-7px;border:1.5px solid #888;border-radius:3px}
.opt.check[aria-checked=true]::before{background:#2f8cf0;border-color:#2f8cf0;box-shadow:inset 0 0 0 2px #fff}
.popover h2{font-size:14px;font-weight:600;margin:0 0 8px}
.popover h2.gap{margin-top:12px}
.popover dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:4px 12px}
.popover dt{color:#777}
.popover dd{margin:0;word-break:break-word}
.popover p{margin:8px 0 0;color:#555}
.popover ul{margin:8px 0 0;padding-left:18px;color:#555}
.opt{border:0;background:none;text-align:left;font:inherit;color:#333;padding:7px 10px;border-radius:4px;cursor:pointer}
.opt:hover{background:#eef4fd}
.opt.sel{background:#2f8cf0;color:#fff}
.panel{position:fixed;right:70px;top:60px;width:min(640px,calc(100vw - 100px));max-height:calc(100vh - 80px);display:flex;flex-direction:column;background:#fff;color:#333;border-radius:6px;box-shadow:0 10px 40px rgba(0,0,0,.5);font-size:13px;overflow:hidden}
.search{margin:12px 14px 4px;padding:8px 10px;border:1px solid #cfd4da;border-radius:6px;font:inherit;color:#333;background:#fff}
.search:focus-visible,.dlg input:focus-visible,.dlg select:focus-visible,.dlg textarea:focus-visible,.dlg button:focus-visible,.panel button:focus-visible{outline:2px solid #4aa3ff;outline-offset:1px}
.scroll{overflow:auto;padding:4px 14px 14px}
.group h3{font-size:12px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:#777;margin:14px 0 8px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;margin-top:8px}
.cell{position:relative;display:flex;flex-direction:column}
.card{display:flex;flex-direction:column;align-items:center;gap:6px;width:100%;flex:1;padding:12px 8px 10px;border:1px solid #d5d9de;border-radius:6px;background:#fff;color:#333;font:inherit;cursor:pointer;text-align:center}
.card:hover{border-color:#2f8cf0;background:#f5f9ff}
.card[aria-current=true]{border-color:#2f8cf0;background:#eaf3fe;box-shadow:inset 0 0 0 1px #2f8cf0}
.card .shape-box{display:flex;align-items:center;justify-content:center;width:34px;height:34px;color:#555}
.card .shape{display:block;border:1.5px solid currentColor;border-radius:4px}
.card .name{font-weight:600;line-height:1.25}
.card .size{color:#777;font-size:12px}
.card.add{min-height:100px;justify-content:center;border-style:dashed;color:#2f6fbf}
.card.add .plus{font-size:26px;line-height:1}
.tools-row{position:absolute;top:2px;left:2px;right:2px;display:flex;gap:2px;justify-content:flex-end;pointer-events:none}
.tools-row button{pointer-events:auto;border:0;background:transparent;color:#777;font:inherit;font-size:12px;padding:2px 5px;border-radius:4px;cursor:pointer}
.tools-row button:hover{background:#eef1f4;color:#222}
.tools-row .star{font-size:15px;line-height:1;margin-right:auto}
.tools-row .star.on{color:#d99100}
.confirm{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:4px;padding:6px;border-radius:4px;background:#fdf0ef;color:#7a1f19;font-size:12px}
.confirm button{border:1px solid #c9ccd0;background:#fff;color:#333;border-radius:4px;font:inherit;font-size:12px;padding:3px 8px;cursor:pointer}
.confirm .confirm-delete{background:#c0392b;border-color:#c0392b;color:#fff}
.empty{color:#777;margin:16px 0}
.scrim{position:fixed;inset:0;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center}
.dlg{width:min(460px,calc(100vw - 32px));max-height:calc(100vh - 32px);overflow:auto;background:#fff;color:#333;border:0;border-radius:8px;padding:18px 20px;box-shadow:0 10px 40px rgba(0,0,0,.5);font:13px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif}
dialog.dlg{margin:auto}
dialog.dlg::backdrop{background:rgba(0,0,0,.5)}
.dlg h2{font-size:16px;font-weight:600;margin:0 0 12px}
.dlg .field{display:flex;flex-direction:column;gap:4px;margin-bottom:10px;flex:1;min-width:0}
.dlg .row{display:flex;gap:10px}
.dlg label{font-weight:600}
.dlg input,.dlg select,.dlg textarea{width:100%;padding:7px 9px;border:1px solid #cfd4da;border-radius:6px;font:inherit;color:#333;background:#fff}
.dlg textarea{resize:vertical;font-size:12px}
.dlg [aria-invalid=true]{border-color:#c0392b}
.dlg .hint{color:#777;font-size:12px}
.dlg .err{color:#b3261e;font-size:12px}
.dlg .actions{display:flex;gap:8px;justify-content:flex-end;margin-top:6px}
.dlg .actions button{padding:8px 14px;border-radius:6px;border:1px solid #c9ccd0;background:#fff;color:#333;font:inherit;cursor:pointer}
.dlg .actions .primary{background:#2f8cf0;border-color:#2f8cf0;color:#fff}
.dlg .actions button:disabled{opacity:.6;cursor:default}
`;
