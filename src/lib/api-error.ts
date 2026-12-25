import { isAxiosError } from "axios";

export type ApiIssue = {
  path: string;
  message: string;
};

// The codes in the backend's Error schema.
type BackendErrorCode =
  | "ValidationError"
  | "Unauthorized"
  | "Forbidden"
  | "NotFound"
  | "Conflict"
  | "RuleBroken"
  | "InternalError";

// NetworkError is ours: the backend sent no response.
export type ApiErrorCode = BackendErrorCode | "NetworkError";

type ErrorBody = {
  error: {
    code: BackendErrorCode;
    message: string;
    requestId: string;
    issues?: ApiIssue[];
  };
};

type ApiErrorDetails = {
  code: ApiErrorCode;
  message: string;
  requestId?: string;
  issues?: ApiIssue[];
};

/** The one error every failed API call throws. */
export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly requestId?: string;
  /** Only on ValidationError. */
  readonly issues?: ApiIssue[];

  constructor(details: ApiErrorDetails, options?: ErrorOptions) {
    super(details.message, options);
    this.name = "ApiError";
    this.code = details.code;
    this.requestId = details.requestId;
    this.issues = details.issues;
  }
}

function isErrorBody(body: unknown): body is ErrorBody {
  if (typeof body !== "object" || body === null || !("error" in body)) {
    return false;
  }
  const { error } = body;
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    "message" in error &&
    "requestId" in error
  );
}

export function toApiError(error: unknown): ApiError {
  // The request ID comes from the body: CORS hides the X-Request-Id header.
  if (isAxiosError(error) && isErrorBody(error.response?.data)) {
    return new ApiError(error.response.data.error, { cause: error });
  }
  // No response, or one that didn't come from the backend (such as a proxy's).
  return new ApiError(
    { code: "NetworkError", message: "Can't reach the server. Try again." },
    { cause: error },
  );
}
