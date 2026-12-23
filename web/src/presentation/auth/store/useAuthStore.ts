import { create } from "zustand";

import { setUnauthorizedHandler } from "@/core/api/mgpApi";
import { authCheckStatus, authLogin } from "@/core/auth/actions/auth-actions";
import {
  LoginFailureReason,
  Session,
} from "@/core/auth/interfaces/login-result";
import { User } from "@/core/auth/interfaces/user";
import { tokenStorage } from "@/helpers/token-storage";
import { queryClient } from "@/presentation/common/query-client";

/** `error`: the session could not be checked, e.g. there is no connection. */
export type AuthStatus =
  | "checking"
  | "authenticated"
  | "unauthenticated"
  | "error";

interface AuthState {
  status: AuthStatus;
  user?: User;

  login: (
    email: string,
    password: string,
  ) => Promise<{ ok: true } | { ok: false; reason: LoginFailureReason }>;
  checkStatus: () => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()((set, get) => {
  const startSession = ({ user, token }: Session) => {
    tokenStorage.set(token);
    set({ status: "authenticated", user });
  };

  return {
    status: "checking",
    user: undefined,

    login: async (email, password) => {
      const result = await authLogin(email, password);
      if (!result.ok) return result;

      startSession(result);
      return { ok: true };
    },

    checkStatus: async () => {
      if (!tokenStorage.get()) return get().logout();

      set({ status: "checking" });
      try {
        const session = await authCheckStatus();
        if (session) startSession(session);
        else get().logout();
      } catch {
        set({ status: "error" });
      }
    },

    logout: () => {
      tokenStorage.clear();
      // The next account to sign in must not see this one's data.
      queryClient.clear();
      set({ status: "unauthenticated", user: undefined });
    },
  };
});

setUnauthorizedHandler(() => useAuthStore.getState().logout());
