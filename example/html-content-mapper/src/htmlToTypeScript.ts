import * as cheerio from "cheerio";
import { readFileSync } from "node:fs";

export function htmlToTypeScript(file: string | URL) {
  const $ = cheerio.load(readFileSync(file));
  const ids = $("[id]")
    .toArray()
    .map((element) => [$(element).attr("id"), element.tagName] as [string, string])
    .filter(([id]) => id !== undefined);

  return `
import type { HtmlComponent, ComponentElement, ComponentInput } from "html-content-mapper";
import { htmlComponent } from "html-content-mapper";

type IdentifiedElements = {
  ${ids.map(([id, tagName]) => `${id}: ${tagToComponent(tagName)}`).join(",\n")}
};

const component = htmlComponent<IdentifiedElements>(${typeof file === "string" ? `"${file}"` : `new URL("${file.toString()}")`});
export default component;
  `;
}

function tagToComponent(tag: string) {
  switch (tag) {
    case "input":
      return "ComponentInput";
    default:
      return "ComponentElement";
  }
}
