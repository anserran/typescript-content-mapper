import { registerHooks } from "node:module";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

registerHooks({
  load(url, context, nextLoad) {
    const file = new URL(url);
    if (file.pathname.endsWith(".env")) {
      const vars = Object.fromEntries(
        readFileSync(fileURLToPath(url), "utf8")
          .toString()
          .split("\n")
          .map((line) => line.split("="))
          .filter((parts) => parts.length === 2),
      );
      return {
        format: "module",
        shortCircuit: true,
        source: `const vars = ${JSON.stringify(vars)}; export default vars;`,
      };
    }
    return nextLoad(url, context);
  },
});
