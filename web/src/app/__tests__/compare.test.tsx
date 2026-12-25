import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MockAdapter from "axios-mock-adapter";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { mgpApi } from "@/core/api/mgpApi";
import { useAuthStore } from "@/presentation/auth/store/useAuthStore";
import { queryClient } from "@/presentation/common/query-client";
import { routes } from "../router";

const file = (name: string) => ({
  url: `https://files.test/${name}`,
  fileName: name,
});
const photo = (id: string) => ({ id, url: `https://files.test/${id}.jpg` });
const record = (id: string, date: string, overrides = {}) => ({
  id,
  date,
  comments: null,
  files: { diet: null, inbody: file(`${id}.pdf`), routine: null },
  photos: [],
  ...overrides,
});

const records = [
  record("dec", "2026-12-01", { photos: [photo("dec1"), photo("dec2")] }),
  record("nov", "2026-11-01", { photos: [photo("nov1")] }),
  record("oct", "2026-10-01"),
];

const renderAt = (path: string) => {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return router;
};

const side = (name: "Primera fecha" | "Segunda fecha") =>
  within(screen.getByRole("region", { name }));
const shownPdfs = () =>
  screen
    .getAllByTitle(/^PDF de/)
    .map((frame) => frame.getAttribute("src")?.match(/(\w+)\.pdf/)?.[1]);

let api: MockAdapter;
beforeEach(() => {
  api = new MockAdapter(mgpApi);
  api.onGet("/tracking-records").reply(200, records);
  useAuthStore.setState({
    status: "authenticated",
    user: {
      id: "u1",
      email: "ana@test.com",
      fullName: "Ana Test",
      isActive: true,
      roles: ["user"],
    },
  });
});
afterEach(() => {
  api.restore();
  queryClient.clear();
});

describe("compare", () => {
  it("goes from the list to the two most recent PDFs", async () => {
    renderAt("/");
    await userEvent.click(await screen.findByRole("link", { name: "Comparar" }));

    await screen.findByRole("heading", { name: "Comparar" });
    expect(shownPdfs()).toEqual(["nov", "dec"]);
  });

  it("is not offered in the list with fewer than two records", async () => {
    api.onGet("/tracking-records").reply(200, records.slice(0, 1));
    renderAt("/");
    await screen.findByText("1 dic 2026");
    expect(
      screen.queryByRole("link", { name: "Comparar" }),
    ).not.toBeInTheDocument();
  });

  it("goes from a record's PDF to that PDF and the previous one", async () => {
    api.onGet("/tracking-records/nov").reply(200, records[1]);
    renderAt("/registros/nov");
    await userEvent.click(await screen.findByRole("link", { name: "Comparar" }));

    await screen.findByRole("heading", { name: "Comparar" });
    expect(shownPdfs()).toEqual(["oct", "nov"]);
  });

  it("keeps the chosen dates in the URL", async () => {
    const router = renderAt("/comparar");
    await userEvent.selectOptions(
      await screen.findByRole("combobox", { name: "Primera fecha" }),
      "1 oct 2026",
    );

    expect(shownPdfs()).toEqual(["oct", "dec"]);
    expect(router.state.location.search).toBe("?tipo=inbody&a=oct&b=dec");
    expect(
      side("Segunda fecha").getByRole("option", { name: "1 oct 2026" }),
    ).toBeDisabled();
  });

  it("explains what is missing and lets the user change the kind", async () => {
    renderAt("/comparar?tipo=diet");
    await screen.findByText(
      "Necesitas al menos dos registros con Dieta para comparar",
    );
    await userEvent.click(screen.getByRole("button", { name: "InBody" }));
    expect(shownPdfs()).toEqual(["nov", "dec"]);
  });

  it("compares one photo of each date and opens it full screen", async () => {
    renderAt("/comparar?tipo=photos");
    await screen.findByRole("heading", { name: "Comparar" });
    await screen.findByRole("combobox", { name: "Primera fecha" });

    const second = side("Segunda fecha");
    await userEvent.click(second.getByRole("button", { name: "Elegir foto 2" }));
    expect(
      second.getByRole("img", { name: "Foto 2, 1 dic 2026" }),
    ).toHaveAttribute("src", "https://files.test/dec2.jpg");
    expect(
      side("Primera fecha").getByRole("img", { name: "Foto 1, 1 nov 2026" }),
    ).toHaveAttribute("src", "https://files.test/nov1.jpg");

    await userEvent.click(second.getByRole("button", { name: "Ver foto 2" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("2 de 2");
  });

  it("offers links instead of embedded PDFs on a phone", async () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({
      matches: true,
      addEventListener: () => {},
      removeEventListener: () => {},
    } as unknown as MediaQueryList);
    renderAt("/comparar?tipo=inbody");

    const links = await screen.findAllByRole("link", {
      name: /Abrir en otra pestaña/,
    });
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "https://files.test/nov.pdf",
      "https://files.test/dec.pdf",
    ]);
    expect(screen.queryByTitle(/^PDF de/)).not.toBeInTheDocument();
  });

  it("can retry when the records fail to load", async () => {
    api.onGet("/tracking-records").reply(500);
    renderAt("/comparar");
    // React Query retries once by itself, a second later.
    const retry = await screen.findByRole(
      "button",
      { name: "Reintentar" },
      { timeout: 3000 },
    );
    api.onGet("/tracking-records").reply(200, records);
    await userEvent.click(retry);
    expect(await screen.findByRole("combobox", { name: "Primera fecha" })).toBeInTheDocument();
  });
});
