import { getAgentDir, type ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { join } from "node:path";
import { formatReport, MAX_DAYS, parseDays, scanSessions } from "./report.ts";

export default function efficiency(pi: ExtensionAPI) {
  pi.registerCommand("efficiency", {
    description: "Compare local Pi usage with the previous period (default: 7 days)",
    async handler(args, ctx) {
      if (!ctx.hasUI) return;
      const days = parseDays(args);
      if (days === undefined) {
        ctx.ui.notify(`Usage: /efficiency [days] (1–${MAX_DAYS}, default 7)`, "warning");
        return;
      }
      try {
        const report = await scanSessions(join(getAgentDir(), "sessions"), days);
        ctx.ui.notify(formatReport(report), "info");
      } catch {
        ctx.ui.notify("Efficiency report unavailable: local scan failed.", "error");
      }
    },
  });
}
