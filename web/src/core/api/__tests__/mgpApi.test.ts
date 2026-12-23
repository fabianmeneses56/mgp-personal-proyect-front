import MockAdapter from "axios-mock-adapter";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { tokenStorage } from "@/helpers/token-storage";
import { mgpApi, setUnauthorizedHandler } from "../mgpApi";

describe("mgpApi", () => {
  let api: MockAdapter;
  const onUnauthorized = vi.fn();

  beforeEach(() => {
    api = new MockAdapter(mgpApi);
    onUnauthorized.mockClear();
    setUnauthorizedHandler(onUnauthorized);
    tokenStorage.set("abc");
  });
  afterEach(() => api.restore());

  it("sends the token", async () => {
    api.onGet("/x").reply(200);
    await mgpApi.get("/x");
    expect(api.history.get[0].headers?.Authorization).toBe("Bearer abc");
  });

  it("does not send the token on login", async () => {
    api.onPost("/auth/login").reply(200);
    await mgpApi.post("/auth/login");
    expect(api.history.post[0].headers?.Authorization).toBeUndefined();
  });

  it("reports a 401 as an expired session", async () => {
    api.onGet("/x").reply(401);
    await expect(mgpApi.get("/x")).rejects.toThrow();
    expect(onUnauthorized).toHaveBeenCalledOnce();
  });

  it("does not treat a rejected login or a server error as an expired session", async () => {
    api.onPost("/auth/login").reply(401);
    api.onGet("/x").reply(500);
    await expect(mgpApi.post("/auth/login")).rejects.toThrow();
    await expect(mgpApi.get("/x")).rejects.toThrow();
    expect(onUnauthorized).not.toHaveBeenCalled();
  });
});
