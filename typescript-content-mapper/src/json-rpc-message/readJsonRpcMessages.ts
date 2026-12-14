import { Buffer } from "node:buffer";
import type { Readable } from "node:stream";
import { JsonRpcErrorCode, type JsonRpcRequest } from "./types.ts";
import { isJsonRpcRequest } from "./isJsonRpcRequest.ts";

/**
 * Generates LSP JsonRPC messages read from a readable (e.g., process.stdin).
 *
 * This function does not support batch messages.
 *
 * A message looks like this:
 * ```
 * Content-Length: ...\r\n
 * \r\n
 * {
 * 	"jsonrpc": "2.0",
 * 	"id": 1,
 * 	"method": "openProject",
 * 	"params": {
 * 	}
 * }
 * ```
 *
 */
export async function* readJsonRpcMessages(readable: Readable): AsyncGenerator<JsonRpcRequest | InvalidJsonRpcRequest> {
  let buffer = Buffer.alloc(0);
  let wake: (() => void) | undefined;
  let ended = false;
  let readableError: unknown = undefined;

  const notify = () => {
    wake?.();
    wake = undefined;
  };

  const onData = (data: Buffer) => {
    buffer = Buffer.concat([buffer, data]);
    notify();
  };

  const onError = (error: unknown) => {
    readableError = error;
    ended = true;
    notify();
  };

  const onEnd = () => {
    ended = true;
    notify();
  };

  readable.on("data", onData);
  readable.on("error", onError);
  readable.on("end", onEnd);
  readable.on("close", onEnd);

  try {
    while (true) {
      if (buffer.length > 0) {
        // There is data to process
        while (true) {
          const headerEnd = buffer.indexOf("\r\n\r\n");
          if (headerEnd === -1) {
            // No full message yet
            break;
          }

          // Content-Length header is present in the buffer.
          // Header is encoded using ascii
          const header = buffer.subarray(0, headerEnd).toString("ascii");
          const match = /content-length:(\s+?[0-9]+)/i.exec(header);

          if (!match) {
            // We found a \r\n\r\n but the Content-Length header was not there.
            yield {
              message: `Invalid header: ${header}`,
              code: JsonRpcErrorCode.InvalidRequest,
            };
            // Discard garbage
            buffer = buffer.subarray(headerEnd + 4);
          } else {
            const length = parseInt(match[1]!);
            const messageStart = headerEnd + 4;
            const messageEnd = messageStart + length;

            if (buffer.length < messageEnd) {
              // No full message yet
              break;
            }

            // A full message is in the buffer
            const message = buffer.subarray(messageStart, messageEnd).toString("utf8");
            buffer = buffer.subarray(messageEnd);
            try {
              const jsonValue = JSON.parse(message) as unknown;
              if (isJsonRpcRequest(jsonValue)) {
                yield jsonValue;
              } else {
                yield {
                  message: `Invalid JSON-RPC Request: ${message}`,
                  code: JsonRpcErrorCode.InvalidRequest,
                };
              }
            } catch (error) {
              yield {
                message: `Unable to parse JSON from message: ${message}`,
                error,
                code: JsonRpcErrorCode.ParseError,
              };
            }
          }
        }
      }

      if (ended) {
        if (buffer.length > 0) {
          yield {
            message: `Stream was closed mid message: ${buffer.toString("utf8")}`,
            code: JsonRpcErrorCode.InternalError,
          };
        }
        break;
      }

      // Stream still sending data. Sleep until we receive something.
      await new Promise<void>((resolve) => {
        wake = resolve;
      });
    }
  } finally {
    readable.removeListener("data", onData);
    readable.removeListener("error", onError);
    readable.removeListener("end", onEnd);
    readable.removeListener("close", onEnd);
  }
  if (readableError) {
    yield {
      message: "Unexpected error",
      error: readableError,
      code: JsonRpcErrorCode.InternalError,
    };
  }
}

export type InvalidJsonRpcRequest = {
  message: string;
  error?: unknown;
  code: JsonRpcErrorCode;
};
