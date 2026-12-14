import type { Readable, Writable } from "node:stream";
import { readJsonRpcMessages } from "../json-rpc-message/readJsonRpcMessages.ts";
import { writeJsonRpcMessage } from "../json-rpc-message/writeJsonRpcMessage.ts";
import type { ContentMapper } from "./types.ts";
import { processJsonRpcRequest } from "./processJsonRpcRequest.ts";

export async function runContentMapper(input: Readable, output: Writable, contentMapper: ContentMapper) {
  for await (const message of readJsonRpcMessages(input)) {
    if ("code" in message) {
      writeJsonRpcMessage(output, {
        jsonrpc: "2.0",
        id: null,
        error: {
          code: message.code,
          message: message.message,
        },
      });
      console.error(message.error);
      continue;
    }

    const response = await processJsonRpcRequest(contentMapper, message);
    if (response) {
      writeJsonRpcMessage(output, response);
    }
  }
}
