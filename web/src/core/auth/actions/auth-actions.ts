import { isAxiosError } from "axios";

import { mgpApi } from "@/core/api/mgpApi";
import {
  LoginFailureReason,
  LoginResult,
  Session,
} from "@/core/auth/interfaces/login-result";
import { User } from "@/core/auth/interfaces/user";

type AuthResponse = User & { token: string };

const toSession = ({ token, ...user }: AuthResponse): Session => ({
  user,
  token,
});

const getFailureReason = (error: unknown): LoginFailureReason => {
  if (!isAxiosError(error)) return "unknown";
  if (!error.response) return "network";
  // 400: the backend's validation rejects a malformed email or password.
  return [400, 401].includes(error.response.status)
    ? "invalid-credentials"
    : "unknown";
};

export const authLogin = async (
  email: string,
  password: string,
): Promise<LoginResult> => {
  try {
    const { data } = await mgpApi.post<AuthResponse>("/auth/login", {
      email: email.trim().toLowerCase(),
      password,
    });
    return { ok: true, ...toSession(data) };
  } catch (error) {
    return { ok: false, reason: getFailureReason(error) };
  }
};

/** Resolves to `null` when the session expired; throws on any other failure. */
export const authCheckStatus = async (): Promise<Session | null> => {
  try {
    const { data } = await mgpApi.get<AuthResponse>("/auth/check-status");
    return toSession(data);
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 401) return null;
    throw error;
  }
};
