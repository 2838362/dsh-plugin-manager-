# dsh-plugin-manager

DSH 插件管理器：侧边栏入口，实时列出第三方插件并一键开关（热切换 + 持久化）。

## 功能

- **侧边栏入口**：左下角设置旁新增 🧩 按钮，点击打开插件管理面板。
- **实时列表**：每次打开/刷新都直接读 Loader 实时状态（`ctx.loader.entries()`），**新安装的插件自动出现**，无需任何配置。
- **一键开关**：点击开关立即生效（Loader 层热切换，fiber 即时卸载/恢复），同时写入 `cordis.patch.yml` 持久化，重启后保持。
- **动态分类**：`@deepseek-ai/*` 及含 `:` 的系统模块自动锁定；管理器自身锁定。第三方插件全部可管理。
- **状态展示**：运行中 / 已禁用 / 加载失败 / 加载中。

## 安装

```powershell
# 停服务 → 安装 → 重启（安全顺序）
netstat -ano | findstr :3080
taskkill /PID <PID> /F
dsh plugin --profile web add github:2838362/dsh-plugin-manager-
# 双击 DSH Web.lnk 重启
```

> 若从 GitHub 安装时 pnpm 提示 prepare 脚本被阻止，把输出中给出的 key 加到
> `C:\Users\asus\.dsh\profiles\web\pnpm-workspace.yaml` 的 `allowBuilds` 下重试。

## 卸载

```powershell
dsh plugin --profile web remove dsh-plugin-manager
```

## HTTP 接口

| 接口 | 方法 | 说明 |
|---|---|---|
| `/api/plugin-manager/list` | GET | 返回全部 Loader 条目：id / moduleName / enabled / phase / official / locked |
| `/api/plugin-manager/toggle` | POST | `{id, disabled}` → 持久化 + 热应用；返回 `{ok, hot, hotError, method, diag}` |

## 已知平台行为（非本插件缺陷）

- **HTTP 路由残留**：插件通过 `ctx.webServer.register` 注册的原始 HTTP 端点，在热禁用后可能继续响应（即使 fiber 已卸载）。插件的工具/命令/服务会随 fiber 立即停止；只有注册了原始 HTTP 端点的插件存在此残留，重启后清除。
- **热启用失败**：如果某插件在禁用时未正确清理其资源（如上），重新启用可能报 `duplicate route` 类错误，此时重启 dsh 即可。

## 开发

```powershell
npm install        # esbuild + js-yaml（js-yaml 会打进宿主 bundle，无运行时依赖）
node build.mjs     # 产出 lib/index.js（宿主，自包含）+ lib/client.js（浏览器半身）
```

宿主半身：`src/index.js`（列表 / 开关 / 持久化 / 分类）。
浏览器半身：`src/client.jsx` + `src/components.jsx`（侧边栏按钮 + 管理面板）。

## License

MIT
