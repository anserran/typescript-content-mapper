import { strictEqual } from "node:assert/strict";
import { describe, it } from "node:test";
import { renderHeader } from "../renderHeader.ts";

describe("renderHeader", () => {
  it("should render", () => {
    strictEqual(
      renderHeader(),
      `<html><head></head><body><header>
  <a href="https://anserran.dev">anserran.dev</a>
  <input id="search" type="search" value="TypeScript">
  <span id="language">ES</span>
</header>
</body></html>`,
    );
  });
});
