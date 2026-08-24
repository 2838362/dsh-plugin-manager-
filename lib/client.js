window.__ModuleLoader__.load({
  id: "dsh-plugin-manager",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
var P=Object.create;var u=Object.defineProperty;var T=Object.getOwnPropertyDescriptor;var O=Object.getOwnPropertyNames;var z=Object.getPrototypeOf,C=Object.prototype.hasOwnProperty;var j=(e,i)=>{for(var n in i)u(e,n,{get:i[n],enumerable:!0})},f=(e,i,n,a)=>{if(i&&typeof i=="object"||typeof i=="function")for(let s of O(i))!C.call(e,s)&&s!==n&&u(e,s,{get:()=>i[s],enumerable:!(a=T(i,s))||a.enumerable});return e};var F=(e,i,n)=>(n=e!=null?P(z(e)):{},f(i||!e||!e.__esModule?u(n,"default",{value:e,enumerable:!0}):n,e)),$=e=>f(u({},"__esModule",{value:!0}),e);var M={};j(M,{apply:()=>I,inject:()=>G});module.exports=$(M);var o=F(require("react"),1),E="/api/plugin-manager/list",H="/api/plugin-manager/toggle";function L(e){let i=o.default.useSyncExternalStore(n=>e?.subscribe?.(n)??(()=>{}),()=>e?.getSnapshot?.().active??"en",()=>"en");return String(i).toLowerCase().startsWith("zh")?"zh":"en"}function b({wide:e,controller:i,t:n}){return o.default.createElement("button",{type:"button",className:"plugmgr-foot",title:n("open"),onClick:()=>i.toggle()},o.default.createElement("span",{"aria-hidden":"true"},"\u{1F9E9}"),e?o.default.createElement("span",null,n("title")):null)}function A({entry:e,t:i,toggling:n,onToggle:a}){let s=e.enabled?o.default.createElement("span",{className:`plugmgr-badge ${e.phase==="failed"?"failed":"active"}`},e.phase==="failed"?i("failed"):i("running")):o.default.createElement("span",{className:"plugmgr-badge disabled"},i("disabled"));return o.default.createElement("li",{className:`plugmgr-row ${e.locked?"locked":""}`},o.default.createElement("div",{className:"plugmgr-row-main"},o.default.createElement("div",{className:"plugmgr-row-name"},e.locked?"\u{1F512} ":"",e.moduleName||e.id),o.default.createElement("div",{className:"plugmgr-row-meta"},"id: ",e.id)),s,e.locked?o.default.createElement("span",{className:"plugmgr-badge"},i("locked")):o.default.createElement("button",{type:"button",className:`plugmgr-switch ${e.enabled?"on":""}`,"aria-label":e.enabled?i("disabled"):i("running"),disabled:n,onClick:()=>a(e)}))}function x({controller:e,t:i,localeService:n}){let a=o.default.useSyncExternalStore(r=>e.subscribe(r),()=>e.isOpen),s=L(n),[l,g]=o.default.useState({status:"idle",entries:[],error:null,toggling:{},notice:null,noticeKind:"ok"}),c=o.default.useCallback(()=>{g(r=>({...r,status:r.entries.length?"ready":"loading"})),fetch(E).then(r=>r.ok?r.json():Promise.reject(new Error(`HTTP ${r.status}`))).then(r=>g({status:"ready",entries:r.entries??[],error:null,toggling:{},notice:null,noticeKind:"ok"})).catch(r=>g(t=>({...t,status:"error",error:String(r?.message??r)})))},[]);if(o.default.useEffect(()=>{a&&l.status==="idle"&&c()},[a,l.status,c]),!a)return null;let N=r=>{g(t=>({...t,toggling:{...t.toggling,[r.id]:!0}})),fetch(H,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({id:r.id,disabled:r.enabled})}).then(t=>t.ok?t.json():Promise.reject(new Error(`HTTP ${t.status}`))).then(t=>{g(d=>({...d,toggling:{...d.toggling,[r.id]:!1},notice:t.hot?i("hotOk"):i("restartNeeded"),noticeKind:"ok"})),c()}).catch(t=>g(d=>({...d,toggling:{...d.toggling,[r.id]:!1},notice:`${i("toggleFailed")}: ${t?.message??t}`,noticeKind:"error"})))},h=l.entries.filter(r=>!r.official),S=l.entries.filter(r=>r.official);return o.default.createElement("div",{className:"plugmgr-backdrop",onClick:()=>e.close()},o.default.createElement("div",{className:"plugmgr-card",role:"dialog","aria-modal":"true",onClick:r=>r.stopPropagation()},o.default.createElement("div",{className:"plugmgr-head"},o.default.createElement("span",null,"\u{1F9E9} ",i("title")),o.default.createElement("span",{className:"plugmgr-head-actions"},o.default.createElement("button",{type:"button",className:"plugmgr-btn",onClick:c,title:i("refreshHint")},i("refresh")),o.default.createElement("button",{type:"button",className:"plugmgr-btn",onClick:()=>e.close()},i("close")))),o.default.createElement("div",{className:"plugmgr-body"},l.status==="error"?o.default.createElement("div",{className:"plugmgr-notice error"},i("listFailed"),": ",l.error):null,o.default.createElement("div",{className:"plugmgr-section-title"},i("thirdParty")),h.length===0?o.default.createElement("div",{className:"plugmgr-empty"},i("noThirdParty")):o.default.createElement("ul",{style:{listStyle:"none",margin:0,padding:0}},h.map(r=>o.default.createElement(A,{key:r.id,entry:r,t:i,toggling:!!l.toggling[r.id],onToggle:N}))),o.default.createElement("div",{className:"plugmgr-section-title"},i("system")," \xB7 ",S.length),o.default.createElement("div",{className:"plugmgr-empty"},i("locked")),l.notice?o.default.createElement("div",{className:`plugmgr-notice ${l.noticeKind==="error"?"error":""}`},l.notice):null)))}var m=class{constructor(){this.isOpen=!1,this.listeners=new Set}subscribe(i){return this.listeners.add(i),()=>this.listeners.delete(i)}#e(){for(let i of this.listeners)i(this.isOpen)}open(){this.isOpen=!0,this.#e()}close(){this.isOpen=!1,this.#e()}toggle(){this.isOpen?this.close():this.open()}};var p="dsh-plugin-manager",v={title:"\u63D2\u4EF6\u7BA1\u7406",open:"\u6253\u5F00\u63D2\u4EF6\u7BA1\u7406",refresh:"\u5237\u65B0",close:"\u5173\u95ED",thirdParty:"\u7B2C\u4E09\u65B9\u63D2\u4EF6",system:"\u7CFB\u7EDF\u63D2\u4EF6\uFF08\u9501\u5B9A\uFF09",locked:"\u7CFB\u7EDF",running:"\u8FD0\u884C\u4E2D",disabled:"\u5DF2\u7981\u7528",failed:"\u52A0\u8F7D\u5931\u8D25",loading:"\u52A0\u8F7D\u4E2D",pending:"\u7B49\u5F85",notRunning:"\u672A\u8FD0\u884C",noThirdParty:"\u8FD8\u6CA1\u6709\u7B2C\u4E09\u65B9\u63D2\u4EF6\u3002\u88C5\u4E00\u4E2A\u8BD5\u8BD5\uFF0C\u5B83\u4F1A\u81EA\u52A8\u51FA\u73B0\u5728\u8FD9\u91CC\u3002",listFailed:"\u5217\u8868\u52A0\u8F7D\u5931\u8D25",toggling:"\u5207\u6362\u4E2D\u2026",hotOk:"\u5DF2\u751F\u6548\uFF08\u65E0\u9700\u91CD\u542F\uFF09",restartNeeded:"\u5DF2\u4FDD\u5B58\uFF0C\u91CD\u542F\u540E\u751F\u6548",toggleFailed:"\u5207\u6362\u5931\u8D25",refreshHint:"\u91CD\u65B0\u8BFB\u53D6\u63D2\u4EF6\u72B6\u6001",empty:"\u6682\u65E0"},w={title:"Plugins",open:"Open plugin manager",refresh:"Refresh",close:"Close",thirdParty:"Third-party plugins",system:"System plugins (locked)",locked:"System",running:"Running",disabled:"Disabled",failed:"Failed",loading:"Loading",pending:"Pending",notRunning:"Not running",noThirdParty:"No third-party plugins yet. Install one and it will appear here automatically.",listFailed:"Failed to load the list",toggling:"Switching\u2026",hotOk:"Applied (no restart needed)",restartNeeded:"Saved, takes effect after restart",toggleFailed:"Toggle failed",refreshHint:"Re-read plugin states",empty:"None"};var K=`
.plugmgr-backdrop {
  position: fixed; inset: 0; z-index: 1200;
  background: rgba(0, 0, 0, 0.45);
  display: flex; align-items: center; justify-content: center;
}
.plugmgr-card {
  width: min(560px, calc(100vw - 48px)); max-height: min(640px, calc(100vh - 96px));
  display: flex; flex-direction: column;
  background: var(--dsh-bg, #1b1e27); color: var(--dsh-fg, #e6e8ee);
  border: 1px solid var(--dsh-border, #33384a); border-radius: 12px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.5); overflow: hidden;
}
.plugmgr-head {
  display: flex; align-items: center; gap: 8px;
  padding: 12px 16px; border-bottom: 1px solid var(--dsh-border, #33384a);
  font-weight: 600;
}
.plugmgr-head-actions { margin-left: auto; display: flex; gap: 8px; }
.plugmgr-btn {
  background: transparent; color: inherit; border: 1px solid var(--dsh-border, #33384a);
  border-radius: 6px; padding: 4px 10px; font-size: 13px; cursor: pointer;
}
.plugmgr-btn:hover { background: rgba(255, 255, 255, 0.06); }
.plugmgr-btn:disabled { opacity: 0.5; cursor: default; }
.plugmgr-body { padding: 12px 16px 16px; overflow-y: auto; }
.plugmgr-section-title {
  font-size: 12px; opacity: 0.65; margin: 10px 0 6px; letter-spacing: 0.04em;
}
.plugmgr-row {
  display: flex; align-items: center; gap: 10px;
  padding: 8px 10px; border-radius: 8px;
}
.plugmgr-row:hover { background: rgba(255, 255, 255, 0.04); }
.plugmgr-row.locked { opacity: 0.6; }
.plugmgr-row-main { flex: 1; min-width: 0; }
.plugmgr-row-name { font-size: 13px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.plugmgr-row-meta { font-size: 12px; opacity: 0.6; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.plugmgr-badge {
  font-size: 11px; padding: 1px 8px; border-radius: 99px;
  border: 1px solid var(--dsh-border, #33384a); white-space: nowrap;
}
.plugmgr-badge.active { color: #4ade80; border-color: rgba(74, 222, 128, 0.4); }
.plugmgr-badge.disabled { color: #94a3b8; }
.plugmgr-badge.failed { color: #f87171; border-color: rgba(248, 113, 113, 0.4); }
.plugmgr-switch {
  position: relative; width: 38px; height: 20px; flex: none;
  border-radius: 99px; border: none; cursor: pointer;
  background: #3a4052; transition: background 0.15s;
}
.plugmgr-switch::after {
  content: ""; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px;
  border-radius: 50%; background: #fff; transition: left 0.15s;
}
.plugmgr-switch.on { background: #22c55e; }
.plugmgr-switch.on::after { left: 20px; }
.plugmgr-switch:disabled { opacity: 0.5; cursor: default; }
.plugmgr-notice {
  margin-top: 10px; padding: 8px 12px; border-radius: 8px; font-size: 13px;
  background: rgba(34, 197, 94, 0.12); color: #4ade80;
}
.plugmgr-notice.error { background: rgba(248, 113, 113, 0.12); color: #f87171; }
.plugmgr-empty { font-size: 13px; opacity: 0.7; padding: 10px 0; }
.plugmgr-foot {
  display: flex; align-items: center; gap: 6px;
  background: transparent; color: inherit; border: none; cursor: pointer;
  font-size: 13px; padding: 6px 10px; border-radius: 8px; width: 100%;
}
.plugmgr-foot:hover { background: rgba(255, 255, 255, 0.06); }
`,y=!1;function k(){if(y)return;y=!0;let e=document.createElement("style");e.textContent=K,document.head.appendChild(e)}var G=["slots","locale"];function I(e){let i=new m,n=e.locale.bind(p);e.effect(()=>e.locale.register(p,{zh:v,en:w}),"plugmgr: locales"),e.effect(()=>k(),"plugmgr: styles"),e.slots.inject("sidebar.footer.action",()=>e.slots.register({name:"sidebar.footer.action",id:"plugmgr-action",order:30,locale:p,inject:()=>({controller:i,t:n,localeService:e.locale})},b)),e.slots.inject("shell.overlay",()=>e.slots.register({name:"shell.overlay",id:"plugmgr-overlay",order:40,locale:p,inject:()=>({controller:i,t:n,localeService:e.locale})},x))}

    return module.exports;
  },
});