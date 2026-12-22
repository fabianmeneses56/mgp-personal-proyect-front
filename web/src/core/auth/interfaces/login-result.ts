import { User } from "./user";

export type LoginFailureReason = "invalid-credentials" | "network" | "unknown";

export interface Session {
  user: User;
  token: string;
}

export type LoginResult =
  | ({ ok: true } & Session)
  | { ok: false; reason: LoginFailureReason };
