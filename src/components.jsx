import React from "react";

const LIST_PATH = "/api/plugin-manager/list";
const TOGGLE_PATH = "/api/plugin-manager/toggle";

/** Follows the harness language setting, live (same pattern as dshmarketplace). */
function useLocale(localeService) {
  const active = React.useSyncExternalStore(
    (fn) => localeService?.subscribe?.(fn) ?? (() => {}),
    () => localeService?.getSnapshot?.().active ?? "en",
    () => "en",
  );
  return String(active).toLowerCase().startsWith("zh") ? "zh" : "en";
}

function phaseLabel(phase, t) {
  switch (phase) {
    case "active":
      return t("running");
    case "failed":
      return t("failed");
    case "loading":
      return t("loading");
    case "pending":
      return t("pending");
    case "unloading":
      return t("loading");
    default:
      return t("notRunning");
  }
}

/** Sidebar foot action: opens the manager overlay. */
export function FooterAction({ wide, controller, t }) {
  return (
    <button
      type="button"
      className="plugmgr-foot"
      title={t("open")}
      onClick={() => controller.toggle()}
    >
      <span aria-hidden="true">🧩</span>
      {wide ? <span>{t("title")}</span> : null}
    </button>
  );
}

function Row({ entry, t, toggling, onToggle }) {
  const badge = entry.enabled ? (
    <span className={`plugmgr-badge ${entry.phase === "failed" ? "failed" : "active"}`}>
      {entry.phase === "failed" ? t("failed") : t("running")}
    </span>
  ) : (
    <span className="plugmgr-badge disabled">{t("disabled")}</span>
  );

  return (
    <li className={`plugmgr-row ${entry.locked ? "locked" : ""}`}>
      <div className="plugmgr-row-main">
        <div className="plugmgr-row-name">
          {entry.locked ? "🔒 " : ""}
          {entry.moduleName || entry.id}
        </div>
        <div className="plugmgr-row-meta">id: {entry.id}</div>
      </div>
      {badge}
      {entry.locked ? (
        <span className="plugmgr-badge">{t("locked")}</span>
      ) : (
        <button
          type="button"
          className={`plugmgr-switch ${entry.enabled ? "on" : ""}`}
          aria-label={entry.enabled ? t("disabled") : t("running")}
          disabled={toggling}
          onClick={() => onToggle(entry)}
        />
      )}
    </li>
  );
}

/** The manager overlay: live list + one-click toggles. */
export function ManagerPanel({ controller, t, localeService }) {
  const isOpen = React.useSyncExternalStore(
    (fn) => controller.subscribe(fn),
    () => controller.isOpen,
  );
  const locale = useLocale(localeService);

  const [state, setState] = React.useState({
    status: "idle",
    entries: [],
    error: null,
    toggling: {},
    notice: null,
    noticeKind: "ok",
  });

  const load = React.useCallback(() => {
    setState((s) => ({ ...s, status: s.entries.length ? "ready" : "loading" }));
    fetch(LIST_PATH)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((data) =>
        setState({
          status: "ready",
          entries: data.entries ?? [],
          error: null,
          toggling: {},
          notice: null,
          noticeKind: "ok",
        }),
      )
      .catch((err) =>
        setState((s) => ({ ...s, status: "error", error: String(err?.message ?? err) })),
      );
  }, []);

  React.useEffect(() => {
    if (isOpen && state.status === "idle") load();
  }, [isOpen, state.status, load]);

  if (!isOpen) return null;

  const toggle = (entry) => {
    setState((s) => ({ ...s, toggling: { ...s.toggling, [entry.id]: true } }));
    fetch(TOGGLE_PATH, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: entry.id, disabled: entry.enabled }),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((data) => {
        setState((s) => ({
          ...s,
          toggling: { ...s.toggling, [entry.id]: false },
          notice: data.hot ? t("hotOk") : t("restartNeeded"),
          noticeKind: "ok",
        }));
        load();
      })
      .catch((err) =>
        setState((s) => ({
          ...s,
          toggling: { ...s.toggling, [entry.id]: false },
          notice: `${t("toggleFailed")}: ${err?.message ?? err}`,
          noticeKind: "error",
        })),
      );
  };

  const thirdParty = state.entries.filter((e) => !e.official);
  const official = state.entries.filter((e) => e.official);

  return (
    <div className="plugmgr-backdrop" onClick={() => controller.close()}>
      <div className="plugmgr-card" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="plugmgr-head">
          <span>🧩 {t("title")}</span>
          <span className="plugmgr-head-actions">
            <button type="button" className="plugmgr-btn" onClick={load} title={t("refreshHint")}>
              {t("refresh")}
            </button>
            <button type="button" className="plugmgr-btn" onClick={() => controller.close()}>
              {t("close")}
            </button>
          </span>
        </div>

        <div className="plugmgr-body">
          {state.status === "error" ? (
            <div className="plugmgr-notice error">
              {t("listFailed")}: {state.error}
            </div>
          ) : null}

          <div className="plugmgr-section-title">{t("thirdParty")}</div>
          {thirdParty.length === 0 ? (
            <div className="plugmgr-empty">{t("noThirdParty")}</div>
          ) : (
            <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {thirdParty.map((entry) => (
                <Row key={entry.id} entry={entry} t={t} toggling={Boolean(state.toggling[entry.id])} onToggle={toggle} />
              ))}
            </ul>
          )}

          <div className="plugmgr-section-title">
            {t("system")} · {official.length}
          </div>
          <div className="plugmgr-empty">{t("locked")}</div>

          {state.notice ? (
            <div className={`plugmgr-notice ${state.noticeKind === "error" ? "error" : ""}`}>
              {state.notice}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
