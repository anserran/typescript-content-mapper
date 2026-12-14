/* https://www.jsonrpc.org/specification */

export type JsonRpcRequest = {
  jsonrpc: "2.0";
  method: string;
  params?: unknown;
  /**
   * If id:
   * * is omitted, it's a notification that expects no answer.
   * * is a number, it cannot be fractional.
   *
   * Usage of null is possible but discouraged.
   */
  id?: string | number | null;
};

export type JsonRpcResponse = {
  id: string | number | null;
  jsonrpc: "2.0";
} & (JsonRpcSuccessData | JsonRpcErrorData);

export type JsonRpcSuccessData = {
  result: unknown;
};

export type JsonRpcErrorData = {
  error: {
    /**
     * Error code. Must be an integer.
     */
    code: number;
    /**
     * Short description for the error
     */
    message: string;
    /**
     * Additional info about the error
     */
    data?: unknown;
  };
};

/**
 * Pre-defined errors. The error codes from and including -32768 to -32000 are reserved for pre-defined errors.
 */
export const JsonRpcErrorCode = {
  ParseError: -32700,
  InvalidRequest: -32600,
  MethodNotFound: -32601,
  InvalidParams: -32602,
  InternalError: -32603,
} as const;

export type JsonRpcErrorCode = (typeof JsonRpcErrorCode)[keyof typeof JsonRpcErrorCode];
