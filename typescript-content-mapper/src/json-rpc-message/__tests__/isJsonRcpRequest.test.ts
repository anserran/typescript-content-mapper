import * as assert from "node:assert";
import { describe, it } from "node:test";

import { isJsonRpcRequest } from "../isJsonRpcRequest.ts";

describe("isJsonRpcRequest", () => {
  [1, undefined, "value", {}, { method: "open", id: 1 }, { jsonrpc: "2.0", method: 1, id: 1 }].forEach((value) => {
    it(`should return false for ${JSON.stringify(value)}`, () => assert.ok(!isJsonRpcRequest(value)));
  });

  [
    { jsonrpc: "2.0", method: "open", id: 1 },
    { jsonrpc: "2.0", method: "open" },
    { jsonrpc: "2.0", method: "open", id: "1" },
    { jsonrpc: "2.0", method: "open", id: "1", params: [1, 2] },
  ].forEach((value) => {
    it(`should return true for ${JSON.stringify(value)}`, () => assert.ok(isJsonRpcRequest(value)));
  });
});
