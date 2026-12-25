import { apiClient } from "./api-client";

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  role: "RA" | "PM" | "CO" | "Admin";
  /** IANA time zone, such as "UTC". */
  timeZone: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type LoginResult = {
  token: string;
  user: AuthUser;
};

export async function login(input: LoginInput): Promise<LoginResult> {
  const { data } = await apiClient.post<LoginResult>("/auth/login", input);
  return data;
}
