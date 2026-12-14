import { runContentMapper } from "@anserran/typescript-content-mapper";
import { readFileSync } from "node:fs";

runContentMapper(process.stdin, process.stdout, {
  initialize: (params) => ({
    positionEncoding: "utf-16",
    diagnosticSource: "env",
  }),
  openProject: (params) => ({}),
  transform: (params) => {
    // Read .env file to extract its shape
    const vars = Object.fromEntries(
      readFileSync(params.fileName, "utf8")
        .toString()
        .split("\n")
        .map((line) => line.split("="))
        .filter((parts) => parts.length === 2),
    );
    return {
      text: `const vars = ${JSON.stringify(vars)} as const; export default vars;`,
      extension: ".ts",
    };
  },
  closeProject: (params) => null,
});
