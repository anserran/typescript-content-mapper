import {
  JsonRpcErrorCode,
  type JsonRpcErrorData,
  type JsonRpcRequest,
  type JsonRpcResponse,
  type JsonRpcSuccessData,
} from "../json-rpc-message/types.ts";
import type {
  CloseProjectParams,
  ContentMapper,
  InitializeParams,
  OpenProjectParams,
  TransformParams,
} from "./types.ts";

export async function processJsonRpcRequest(
  contentMapper: ContentMapper,
  request: JsonRpcRequest,
): Promise<JsonRpcResponse | undefined> {
  if (request.id === undefined) {
    // It's a notification the content mapper does not need to handle.
    return undefined;
  }

  return {
    jsonrpc: "2.0",
    id: request.id,
    ...(await invokeContentMapper(contentMapper, request)),
  };
}

async function invokeContentMapper(
  contentMapper: ContentMapper,
  request: JsonRpcRequest,
): Promise<JsonRpcSuccessData | JsonRpcErrorData> {
  try {
    switch (request.method) {
      case "initialize":
        return { result: await contentMapper.initialize(request.params as InitializeParams) };
      case "openProject":
        return { result: await contentMapper.openProject(request.params as OpenProjectParams) };
      case "transform":
        return { result: await contentMapper.transform(request.params as TransformParams) };
      case "closeProject":
        return { result: await contentMapper.closeProject(request.params as CloseProjectParams) };
      default:
        return {
          error: {
            message: "Invalid method",
            code: JsonRpcErrorCode.MethodNotFound,
          },
        };
    }
  } catch (error: unknown) {
    return {
      error: {
        message:
          error && typeof error === "object" && "message" in error && typeof error.message === "string"
            ? error.message
            : "Unknown error",
        code: JsonRpcErrorCode.InternalError,
      },
    };
  }
}
