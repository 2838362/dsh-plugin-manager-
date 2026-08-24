/** Injected once per page load; scoped class names, neutral theme. */
const CSS = `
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
`;

let installed = false;

export function installStyles() {
  if (installed) return;
  installed = true;
  const el = document.createElement("style");
  el.textContent = CSS;
  document.head.appendChild(el);
}
