export interface OperationLog {
  operationName: string;
  operationType: "query" | "mutation" | "unknown";
  endpoint: string;
  duration: number;
  status: number;
  success: boolean;
}

const maskSensitiveHeaders = (headers: Record<string, string>): Record<string, string> => {
  const masked = { ...headers };
  if (masked.Authorization) {
    masked.Authorization = "Bearer ***";
  }
  return masked;
};

export const logOperation = (log: OperationLog, headers: Record<string, string> = {}): void => {
  const safeHeaders = maskSensitiveHeaders(headers);
  const message = {
    ...log,
    headers: safeHeaders
  };

  console.info(JSON.stringify(message));
};
