import { readFileSync } from "node:fs";
import * as cheerio from "cheerio";
import type { CheerioAPI, BasicAcceptedElems } from "cheerio";

export type HtmlComponent<T extends Record<string, ComponentElement>> = () => T & {
  render(): string;
};

export interface ComponentElement {
  setText(text: string): void;
}

export interface ComponentInput extends ComponentElement {
  setValue(value: string): void;
}

export function htmlComponent<T extends Record<string, ComponentElement>>(file: URL | string): HtmlComponent<T> {
  const content = readFileSync(file, "utf8");
  const $ = cheerio.load(content);
  const elements = Object.fromEntries(
    $("[id]")
      .toArray()
      .map((element) => {
        let component;
        switch (element.tagName) {
          case "input":
            component = componentInput($, element);
            break;
          default:
            component = componentElement($, element);
        }
        return [$(element).attr("id"), component] as [string, ComponentElement];
      }),
  );
  return (() => ({
    ...elements,
    render: () => $.html(),
  })) as HtmlComponent<T>;
}

function componentElement($: CheerioAPI, element: BasicAcceptedElems<any>): ComponentElement {
  return {
    setText(text) {
      $(element).text(text);
    },
  };
}

function componentInput($: CheerioAPI, element: BasicAcceptedElems<any>): ComponentInput {
  return {
    setValue(value) {
      $(element).attr("value", value);
    },
    ...componentElement($, element),
  };
}
