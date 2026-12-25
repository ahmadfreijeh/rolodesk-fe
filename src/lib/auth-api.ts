import { apiClient, LOGIN_PATH } from "./api-client";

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
  const { data } = await apiClient.post<LoginResult>(LOGIN_PATH, input);
  return data;
}

/** The signed-in user, loaded fresh by the backend. */
export async function getMe(): Promise<AuthUser> {
  const { data } = await apiClient.get<{ user: AuthUser }>("/auth/me");
  return data.user;
}
