import axios, { isAxiosError, type InternalAxiosRequestConfig } from "axios";
import { toApiError } from "./api-error";
import { clearToken, getToken } from "@/lib/auth-token";
import { env } from "@/lib/env";

// A 401 here means a wrong email or password, not a bad token.
export const LOGIN_PATH = "/auth/login";

/** Calls the backend from the browser. Every failure is an ApiError. */
export const apiClient = axios.create({ baseURL: env.apiUrl });

// The backend's CORS allows only the Content-Type and Authorization headers.
apiClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }
  return config;
});

type SignedOutListener = () => void;
const signedOutListeners = new Set<SignedOutListener>();

/** Runs the listener when the backend rejects the token. Returns an unsubscribe. */
export function onSignedOut(listener: SignedOutListener): () => void {
  signedOutListeners.add(listener);
  return () => signedOutListeners.delete(listener);
}

// A late 401 for an old token must not end a newer sign-in.
function sentCurrentToken(config: InternalAxiosRequestConfig): boolean {
  const token = getToken();
  const sent = config.headers.get("Authorization");
  return token ? sent === `Bearer ${token}` : !sent;
}

apiClient.interceptors.response.use(undefined, (error: unknown) => {
  const apiError = toApiError(error);
  if (
    apiError.code === "Unauthorized" &&
    isAxiosError(error) &&
    error.config &&
    error.config.url !== LOGIN_PATH &&
    sentCurrentToken(error.config)
  ) {
    clearToken();
    signedOutListeners.forEach((listener) => listener());
  }
  return Promise.reject(apiError);
});
