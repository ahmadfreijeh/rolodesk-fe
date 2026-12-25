import axios from "axios";
import { toApiError } from "./api-error";
import { getToken } from "./auth-token";
import { env } from "./env";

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

apiClient.interceptors.response.use(undefined, (error: unknown) =>
  Promise.reject(toApiError(error)),
);
