import MockAdapter from "axios-mock-adapter";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { mgpApi } from "@/core/api/mgpApi";
import { tokenStorage } from "@/helpers/token-storage";
import { queryClient } from "@/presentation/common/query-client";
import { useAuthStore } from "../useAuthStore";

const user = {
  id: "u1",
  email: "ana@test.com",
  fullName: "Ana Test",
  isActive: true,
  roles: ["user"],
};

describe("useAuthStore", () => {
  let api: MockAdapter;
  const store = () => useAuthStore.getState();

  beforeEach(() => {
    api = new MockAdapter(mgpApi);
    useAuthStore.setState({ status: "checking", user: undefined });
  });
  afterEach(() => {
    api.restore();
    queryClient.clear();
  });

  it("logs in, lowercasing the email and storing the token", async () => {
    api.onPost("/auth/login").reply(200, { ...user, token: "t1" });

    expect(await store().login("ANA@test.com ", "pw")).toEqual({ ok: true });
    expect(JSON.parse(api.history.post[0].data).email).toBe("ana@test.com");
    expect(store()).toMatchObject({ status: "authenticated", user });
    expect(tokenStorage.get()).toBe("t1");
  });

  it("tells wrong credentials apart from connection and server failures", async () => {
    api.onPost("/auth/login").replyOnce(401);
    expect(await store().login("a", "b")).toEqual({
      ok: false,
      reason: "invalid-credentials",
    });
    api.onPost("/auth/login").networkErrorOnce();
    expect(await store().login("a", "b")).toEqual({
      ok: false,
      reason: "network",
    });
    api.onPost("/auth/login").replyOnce(500);
    expect(await store().login("a", "b")).toEqual({
      ok: false,
      reason: "unknown",
    });
  });

  it("does not call the API when there is no token to check", async () => {
    await store().checkStatus();
    expect(api.history.get).toHaveLength(0);
    expect(store().status).toBe("unauthenticated");
  });

  it("restores the session and keeps the renewed token", async () => {
    tokenStorage.set("old");
    api.onGet("/auth/check-status").reply(200, { ...user, token: "new" });
    await store().checkStatus();
    expect(store().status).toBe("authenticated");
    expect(tokenStorage.get()).toBe("new");
  });

  it("ends the session when the token has expired", async () => {
    tokenStorage.set("old");
    api.onGet("/auth/check-status").reply(401);
    await store().checkStatus();
    expect(store().status).toBe("unauthenticated");
    expect(tokenStorage.get()).toBeNull();
  });

  it("keeps the token when the check fails because of the network", async () => {
    tokenStorage.set("old");
    api.onGet("/auth/check-status").networkError();
    await store().checkStatus();
    expect(store().status).toBe("error");
    expect(tokenStorage.get()).toBe("old");
  });

  it("clears the token and the cached data on logout and on any 401", async () => {
    for (const end of [
      async () => store().logout(),
      async () => {
        api.onGet("/x").reply(401);
        await mgpApi.get("/x").catch(() => {});
      },
    ]) {
      tokenStorage.set("t1");
      useAuthStore.setState({ status: "authenticated", user });
      queryClient.setQueryData(["tracking"], ["private"]);

      await end();

      expect(store()).toMatchObject({
        status: "unauthenticated",
        user: undefined,
      });
      expect(tokenStorage.get()).toBeNull();
      expect(queryClient.getQueryData(["tracking"])).toBeUndefined();
    }
  });
});
