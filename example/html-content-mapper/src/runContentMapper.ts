import { type ContentMapper, runContentMapper } from "@anserran/typescript-content-mapper";
import { htmlToTypeScript } from "./htmlToTypeScript.ts";

const contentMapper: ContentMapper = {
  initialize(params) {
    return {
      // JS/TS mappers must use "utf-16" since JS strings are represented using "utf-16".
      positionEncoding: "utf-16",
      diagnosticSource: "html",
    };
  },
  openProject(params) {
    return {};
  },
  transform(params) {
    return {
      text: htmlToTypeScript(params.fileName),
      extension: ".ts",
    };
  },
  closeProject(params) {
    return null;
  },
};

runContentMapper(process.stdin, process.stdout, contentMapper)
  .then(() => {
    console.info("Content Mapper ended");
  })
  .catch((err) => {
    console.error(err);
  });
