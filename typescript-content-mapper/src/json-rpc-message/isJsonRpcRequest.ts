import type { JsonRpcRequest } from "./types.ts";

export function isJsonRpcRequest(value: unknown): value is JsonRpcRequest {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    if ("jsonrpc" in value && value.jsonrpc === "2.0" && "method" in value && typeof value.method === "string") {
      if ("id" in value) {
        return value.id === null || typeof value.id === "string" || typeof value.id === "number";
      }
      return true;
    }
  }
  return false;
}
