import { registerHooks } from "node:module";
import { htmlToTypeScript } from "./htmlToTypeScript.ts";

registerHooks({
  load(url, context, nextLoad) {
    const u = new URL(url);
    if (u.pathname.endsWith(".html")) {
      return {
        format: "module-typescript",
        shortCircuit: true,
        source: htmlToTypeScript(u),
      };
    }
    return nextLoad(url, context);
  },
});
