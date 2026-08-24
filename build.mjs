import { mkdir, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = new URL("./", import.meta.url);
const outDir = new URL("./lib/", root);

// Must match the package name — the loader keys the registry on it.
const PACKAGE_ID = JSON.parse(
  await (await import("node:fs/promises")).readFile(new URL("./package.json", root), "utf8"),
).name;

await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });

// Host half: runs in the harness's Node process. js-yaml is bundled in.
await build({
  entryPoints: [fileURLToPath(new URL("./src/index.js", root))],
  outfile: fileURLToPath(new URL("./index.js", outDir)),
  bundle: true,
  format: "esm",
  platform: "node",
  target: "node22",
  minify: true,
});

// Browser half: written to memory first so the module allowlist below can be
// checked before anything lands on disk.
const client = await build({
  entryPoints: [fileURLToPath(new URL("./src/client.jsx", root))],
  bundle: true,
  format: "cjs",
  platform: "browser",
  target: ["chrome120"],
  external: ["react", "@deepseek-ai/dsh-client-ui-primitives"],
  jsxFactory: "React.createElement",
  jsxFragment: "React.Fragment",
  minify: true,
  write: false,
});

if (client.outputFiles?.length !== 1) {
  throw new Error(`expected one browser bundle, got ${client.outputFiles?.length}`);
}

const code = client.outputFiles[0].text;

// The harness only provides these two modules to a client bundle. Anything
// else resolves to undefined at runtime — fail the build instead.
const ALLOWED = new Set(["react", "@deepseek-ai/dsh-client-ui-primitives"]);
const required = [...code.matchAll(/\brequire\("([^"]+)"\)/g)].map((m) => m[1]);
const unsupported = [...new Set(required)].filter((id) => !ALLOWED.has(id));
if (unsupported.length > 0) {
  throw new Error(`unsupported client modules: ${unsupported.join(", ")}`);
}

const wrapped = [
  "window.__ModuleLoader__.load({",
  `  id: ${JSON.stringify(PACKAGE_ID)},`,
  "  factory: (require) => {",
  "    var module = { exports: {} };",
  "    var exports = module.exports;",
  '    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });',
  code,
  "    return module.exports;",
  "  },",
  "});",
].join("\n");

await writeFile(new URL("./client.js", outDir), wrapped);

console.log(
  `built lib/index.js and lib/client.js (${(wrapped.length / 1024).toFixed(1)} KB client)`,
);
