/**
 * dsh-plugin-manager — host half.
 *
 * Exposes two exact-path HTTP endpoints to the browser half:
 *   GET  /api/plugin-manager/list   — live Loader snapshot (third-party vs official)
 *   POST /api/plugin-manager/toggle — {id, disabled}: persist + hot apply
 *
 * The list is read live from `ctx.loader.entries()` on every call, so a
 * plugin installed after this one (or hot-injected) shows up automatically.
 * Classification is dynamic: `@deepseek-ai/*` modules are official (locked);
 * the manager's own entry is always locked.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { load as yamlLoad, dump as yamlDump } from "js-yaml";

export const name = "dsh-plugin-manager";
export const inject = ["webServer", "loader"];

/** Loader entry id of this plugin itself (see cordis.patch.yml). */
const SELF_ID = "plugmgr";
/** Package name of this plugin (entry ids may carry an `include:` prefix). */
const SELF_NAME = "dsh-plugin-manager";
const BASE = "/api/plugin-manager";
const LIST_PATH = `${BASE}/list`;
const TOGGLE_PATH = `${BASE}/toggle`;

/** Mirrors Cordis FiberState → phase names (see dsh-host-plugin-inventory). */
const FIBER_PHASE = {
  0: "pending",
  1: "loading",
  2: "active",
  3: "failed",
  4: null, // disposed
  5: "unloading",
};

/**
 * Official = anything under the @deepseek-ai scope, plus protocol-ish module
 * names (e.g. `cordis:include`, which is base infrastructure). npm package
 * names cannot contain `:`, so a colon marks a system module.
 */
function isOfficial(moduleName) {
  return (
    typeof moduleName === "string" &&
    (moduleName.startsWith("@deepseek-ai/") ||
      moduleName.startsWith("cordis:") ||
      moduleName.includes(":"))
  );
}

/** Locked = official, or this manager itself (by entry id or package name). */
function isLocked(entry) {
  return (
    isOfficial(entry.options.name) ||
    entry.id === SELF_ID ||
    entry.id.endsWith(`:${SELF_ID}`) ||
    entry.options.name === SELF_NAME
  );
}

/**
 * Works out the profile this copy is installed into from its own file path:
 * `$DSH_HOME/profiles/<name>/node_modules/<pkg>/lib/index.js`.
 */
function profileName() {
  const parts = fileURLToPath(import.meta.url).split(/[\\/]/);
  const at = parts.lastIndexOf("profiles");
  const name = at !== -1 && parts[at + 1] !== "node_modules" ? parts[at + 1] : "web";
  return name;
}

/** `$DSH_HOME/profiles/<name>/cordis.patch.yml` (the user patch layer). */
function patchFilePath() {
  const home = process.env.DSH_HOME || join(process.env.USERPROFILE || process.env.HOME || "", ".dsh");
  return join(home, "profiles", profileName(), "cordis.patch.yml");
}

/** Read the patch layer as an array. Throws when it carries syntax we cannot round-trip. */
function readPatch(path) {
  let raw;
  try {
    raw = readFileSync(path, "utf8");
  } catch {
    return [];
  }
  raw = raw.replace(/^\uFEFF/, ""); // tolerate a UTF-8 BOM (editors/PowerShell)
  try {
    const list = yamlLoad(raw);
    return Array.isArray(list) ? list : [];
  } catch {
    throw new Error("cordis.patch.yml 含无法解析的语法（如 !!js 表达式），请手动处理后再开关");
  }
}

function writePatch(path, list) {
  writeFileSync(path, yamlDump(list), "utf8");
}

/** Upsert one `{id, disabled: true}` entry; removing the entry re-enables. */
function upsertDisabled(list, id, disabled) {
  const next = list.filter(
    (e) => !(e && typeof e === "object" && !Array.isArray(e) && e.id === id),
  );
  if (disabled) next.push({ id, disabled: true });
  return next;
}

function collectEntries(ctx) {
  const entries = [];
  for (const entry of ctx.loader.entries()) {
    if (entry.options.group) continue;
    const moduleName = entry.options.name;
    entries.push({
      id: entry.id,
      moduleName,
      enabled: !entry.disabled,
      explicitlyDisabled: Boolean(entry.options.disabled),
      phase: entry.fiber === undefined ? null : FIBER_PHASE[entry.fiber.state] ?? null,
      official: isOfficial(moduleName),
      locked: isLocked(entry),
    });
  }
  return entries;
}

function send(res, status, data) {
  res.statusCode = status;
  res.setHeader("content-type", "application/json");
  res.end(JSON.stringify(data));
}

async function readJsonBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const body = Buffer.concat(chunks).toString("utf8").replace(/^\uFEFF/, "").trim();
  if (!body) return {};
  try {
    return JSON.parse(body);
  } catch {
    throw new Error("请求体不是合法 JSON");
  }
}

export function apply(ctx) {
  // ctx.effect wires each returned disposer to this plugin's fiber lifecycle,
  // the official pattern for webServer route ownership.
  ctx.effect(() =>
    ctx.webServer.register({
      kind: "exact",
      path: LIST_PATH,
      handler: async (_req, res) => {
        try {
          send(res, 200, { entries: collectEntries(ctx) });
        } catch (err) {
          send(res, 500, { error: String(err?.message ?? err) });
        }
      },
    }),
  );

  ctx.effect(() =>
    ctx.webServer.register({
      kind: "exact",
      path: TOGGLE_PATH,
    handler: async (req, res) => {
      try {
        const { id, disabled } = await readJsonBody(req);
        if (typeof id !== "string" || typeof disabled !== "boolean") {
          return send(res, 400, { error: "需要 { id: string, disabled: boolean }" });
        }

        let target = null;
        for (const entry of ctx.loader.entries()) {
          if (entry.id === id) {
            target = entry;
            break;
          }
        }
        if (!target) return send(res, 404, { error: `没有 id 为 ${id} 的插件条目` });
        if (target.options.group) return send(res, 400, { error: "不能开关分组条目" });

        if (isLocked(target)) {
          return send(res, 403, { error: "该插件是系统插件，已锁定" });
        }

        // The raw entry id inside the include tree is the SHORT form
        // (e.g. "toggletest"); the loader-facing id carries the group prefix
        // ("include:toggletest"). Patches must use the short form.
        const shortId = target.options.id;

        // 1. Persist to the profile patch layer (boot-time composition).
        const patchPath = patchFilePath();
        writePatch(patchPath, upsertDisabled(readPatch(patchPath), shortId, disabled));

        // 2. Hot apply through the include group's official patch channel:
        //    updating the include entry's config fires `internal/update`, which
        //    re-applies patches and rebuilds the tree (live + persisted).
        let hot = true;
        let hotError = null;
        let method = "include.patches";
        try {
          let includeEntry = null;
          for (const entry of ctx.loader.entries()) {
            if (entry.id === "include") {
              includeEntry = entry;
              break;
            }
          }
          if (!includeEntry) throw new Error("找不到 include 组条目");
          const cfg = includeEntry.options.config ?? {};
          const patches = Array.isArray(cfg.patches) ? cfg.patches : [];
          const merged = upsertDisabled(patches, shortId, disabled);
          await ctx.loader.update("include", { config: { ...cfg, patches: merged } });

          // The include rebuild is queued; give it a moment to settle.
          const deadline = Date.now() + 800;
          for (;;) {
            let applied = false;
            for (const e2 of ctx.loader.entries()) {
              if (e2.id === id) applied = (e2.options.disabled ?? false) === disabled;
            }
            if (applied) break;
            if (Date.now() > deadline) {
              hot = false;
              hotError = "include 重建后状态未按预期变化";
              break;
            }
            await new Promise((r) => setTimeout(r, 50));
          }
        } catch (err) {
          hot = false;
          hotError = String(err?.message ?? err);
        }

        let diag = null;
        for (const e2 of ctx.loader.entries()) {
          if (e2.id === id) {
            diag = {
              optionsDisabled: e2.options.disabled,
              effectiveDisabled: e2.disabled,
              phase: e2.fiber === undefined ? null : FIBER_PHASE[e2.fiber.state] ?? null,
            };
          }
        }

        send(res, 200, { ok: true, id, disabled, hot, hotError, method, diag });
      } catch (err) {
        send(res, 500, { error: String(err?.message ?? err) });
      }
    },
    }),
  );
}
