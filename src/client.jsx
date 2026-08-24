import { FooterAction, ManagerPanel } from "./components.jsx";
import { ManagerDialogController } from "./controller.js";
import { NS, en, zh } from "./locales.js";
import { installStyles } from "./styles.js";

export const inject = ["slots", "locale"];

export function apply(ctx) {
  const controller = new ManagerDialogController();
  const t = ctx.locale.bind(NS);

  ctx.effect(() => ctx.locale.register(NS, { zh, en }), "plugmgr: locales");
  ctx.effect(() => installStyles(), "plugmgr: styles");

  ctx.slots.inject("sidebar.footer.action", () =>
    ctx.slots.register(
      {
        name: "sidebar.footer.action",
        id: "plugmgr-action",
        order: 30,
        locale: NS,
        inject: () => ({ controller, t, localeService: ctx.locale }),
      },
      FooterAction,
    ),
  );

  ctx.slots.inject("shell.overlay", () =>
    ctx.slots.register(
      {
        name: "shell.overlay",
        id: "plugmgr-overlay",
        order: 40,
        locale: NS,
        inject: () => ({ controller, t, localeService: ctx.locale }),
      },
      ManagerPanel,
    ),
  );
}
