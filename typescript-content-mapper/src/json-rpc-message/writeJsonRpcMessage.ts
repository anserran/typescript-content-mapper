import { Buffer } from "node:buffer";
import type { Writable } from "node:stream";
import type { JsonRpcResponse } from "./types.ts";

export function writeJsonRpcMessage(writable: Writable, message: JsonRpcResponse) {
  const payload = Buffer.from(JSON.stringify(message));
  writable.write(`Content-Length: ${payload.length}\r\n\r\n${payload.toString("utf8")}`);
}
