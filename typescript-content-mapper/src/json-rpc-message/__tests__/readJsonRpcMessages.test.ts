import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { PassThrough, type Readable } from "node:stream";
import { beforeEach, describe, it } from "node:test";
import { JsonRpcErrorCode, type JsonRpcRequest } from "../types.ts";
import { type InvalidJsonRpcRequest, readJsonRpcMessages } from "../readJsonRpcMessages.ts";

describe("readJsonRpcMessages", () => {
  let stream: PassThrough;
  let resultPromise: Promise<(JsonRpcRequest | InvalidJsonRpcRequest)[]>;

  beforeEach(() => {
    stream = new PassThrough();
    resultPromise = collect(stream);
  });

  it("should read messages", async () => {
    const message1: JsonRpcRequest = { jsonrpc: "2.0", method: "open", id: 1 };
    const message2: JsonRpcRequest = { jsonrpc: "2.0", method: "close", id: 2 };
    stream.write(serialize(message1));
    stream.write(serialize(message2));
    stream.end();

    deepStrictEqual(await resultPromise, [message1, message2]);
  });

  it("should read chunked messages", async () => {
    const message1: JsonRpcRequest = { jsonrpc: "2.0", method: "open", id: 1 };
    const message2: JsonRpcRequest = { jsonrpc: "2.0", method: "close", id: 2 };
    let data = serialize(message1) + serialize(message2);
    while (data.length > 0) {
      const chunkLength = Math.min(data.length, 1 + Math.round(Math.random() * 4));
      const chunk = data.substring(0, chunkLength);
      stream.write(chunk);
      data = data.substring(chunkLength);
    }
    stream.end();

    deepStrictEqual(await resultPromise, [message1, message2]);
  });

  it("should return invalid JSON-RPC request error", async () => {
    stream.end(serialize({}));
    const result = await resultPromise;
    strictEqual(result.length, 1);
    ok(result[0] && "code" in result[0]);
    strictEqual(result[0].code, JsonRpcErrorCode.InvalidRequest);
  });

  it("should return parse error", async () => {
    const payload = Buffer.from("ñor");
    stream.end(`Content-Length: ${payload.length}\r\n\r\n${payload.toString("utf8")}`);
    const result = await resultPromise;
    strictEqual(result.length, 1);
    ok(result[0] && "code" in result[0]);
    strictEqual(result[0].code, JsonRpcErrorCode.ParseError);
  });

  it("should return stream closed mid message", async () => {
    stream.end("Content");
    const result = await resultPromise;
    strictEqual(result.length, 1);
    ok(result[0] && "code" in result[0]);
    strictEqual(result[0].code, JsonRpcErrorCode.InternalError);
  });

  it("should return internal error", async () => {
    stream.destroy(new Error());
    const result = await resultPromise;
    strictEqual(result.length, 1);
    ok(result[0] && "code" in result[0]);
    strictEqual(result[0].code, JsonRpcErrorCode.InternalError);
  });

  it("should return invalid request error when wrong header", async () => {
    stream.write(`Content\r\n\r\n`);
    const message: JsonRpcRequest = { jsonrpc: "2.0", method: "close", id: 2 };
    stream.write(serialize(message));
    stream.end();
    const result = await resultPromise;
    strictEqual(result.length, 2);
    ok(result[0] && "code" in result[0]);
    strictEqual(result[0].code, JsonRpcErrorCode.InvalidRequest);
    deepStrictEqual(result[1], message);
  });

  it("should end when stream destroys", async () => {
    const message: JsonRpcRequest = { jsonrpc: "2.0", method: "open", id: 1 };
    stream.write(serialize(message));
    stream.destroy();
    deepStrictEqual(await resultPromise, [message]);
  });

  it("should process messages with content type", async () => {
    const message: JsonRpcRequest = { jsonrpc: "2.0", method: "open", id: 1 };
    stream.end(serialize(message, true));
    deepStrictEqual(await resultPromise, [message]);
  });
});

async function collect(readable: Readable) {
  const messages = [];
  for await (const message of readJsonRpcMessages(readable)) {
    messages.push(message);
  }
  return messages;
}

function serialize(message: unknown, includeContentType = false) {
  const payload = Buffer.from(JSON.stringify(message));
  return (
    `${includeContentType ? "Content-Type: application/vscode-jsonrpc; charset=utf-8\r\n" : ""}Content-Length: ${payload.length}\r\n\r\n` +
    payload.toString("utf8")
  );
}
