import { QueryClientProvider } from "@tanstack/react-query";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MockAdapter from "axios-mock-adapter";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { mgpApi } from "@/core/api/mgpApi";
import { shrinkPhoto } from "@/helpers/shrink-photo";
import { tokenStorage } from "@/helpers/token-storage";
import { useAuthStore } from "@/presentation/auth/store/useAuthStore";
import { queryClient } from "@/presentation/common/query-client";
import { inbodyValues } from "@/test/inbody-values";
import { routes } from "../router";

// jsdom can't decode images. Its own test covers it.
vi.mock("@/helpers/shrink-photo", () => ({ shrinkPhoto: vi.fn() }));

const user = {
  id: "u1",
  email: "ana@test.com",
  fullName: "Ana Test",
  isActive: true,
  roles: ["user"],
};
const pdf = (name: string) =>
  new File(["%PDF"], name, { type: "application/pdf" });
const photo = (name: string) => new File(["x"], name, { type: "image/jpeg" });
const photos = (count: number) =>
  Array.from({ length: count }, (_, index) => photo(`${index + 1}.jpg`));

const record = {
  id: "r1",
  date: "2026-12-01",
  comments: null,
  files: { diet: null, inbody: null, routine: null },
  photos: [],
  inbodyValues: null,
};
const file = (name: string) => ({
  url: `https://files.test/${name}`,
  fileName: name,
});

const renderAt = (path: string) => {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return router;
};

let api: MockAdapter;
beforeEach(() => {
  api = new MockAdapter(mgpApi);
  vi.mocked(shrinkPhoto).mockImplementation(async (file) => file);
  tokenStorage.set("t");
  useAuthStore.setState({ status: "authenticated", user });
});
afterEach(() => {
  api.restore();
  queryClient.clear();
});

describe("session", () => {
  beforeEach(() => useAuthStore.getState().logout());

  it("asks to sign in and then returns to the requested page", async () => {
    api.onPost("/auth/login").reply(200, { ...user, token: "t" });
    const router = renderAt("/registros/nuevo");

    expect(router.state.location.pathname).toBe("/login");
    await userEvent.type(screen.getByLabelText("Correo electrónico"), "a@b.co");
    await userEvent.type(screen.getByLabelText("Contraseña"), "pw");
    await userEvent.click(screen.getByRole("button", { name: "Ingresar" }));

    await screen.findByRole("heading", { name: "Nuevo registro" });
    expect(screen.getByText("Ana Test")).toBeInTheDocument();
  });

  it("explains why the sign-in failed", async () => {
    api.onPost("/auth/login").replyOnce(401).onPost("/auth/login").networkError();
    renderAt("/login");
    await userEvent.type(screen.getByLabelText("Correo electrónico"), "a@b.co");
    await userEvent.type(screen.getByLabelText("Contraseña"), "pw");

    const submit = screen.getByRole("button", { name: "Ingresar" });
    await userEvent.click(submit);
    expect(await screen.findByRole("alert")).toHaveTextContent(/no son correctos/);
    await userEvent.click(submit);
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(/conexión/),
    );
  });
});

describe("tracking", () => {
  it("creates a record with a PDF and shows it", async () => {
    const created = {
      ...record,
      comments: "Buen mes",
      files: { ...record.files, diet: file("d.pdf") },
    };
    api.onGet("/tracking-records").replyOnce(200, []);
    api.onGet("/tracking-records").reply(200, [created]);
    api.onGet("/tracking-records/r1").reply(200, created);
    api.onPost("/tracking-records").reply(201, created);

    const router = renderAt("/");
    await screen.findByText("Aún no hay registros");
    await userEvent.click(screen.getByRole("link", { name: "Nuevo registro" }));

    fireEvent.change(screen.getByLabelText("Fecha"), {
      target: { value: "2026-12-01" },
    });
    await userEvent.upload(screen.getByLabelText("PDF de Dieta"), pdf("d.pdf"));
    await userEvent.type(screen.getByLabelText(/Comentarios/), "Buen mes");
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }));

    await screen.findByRole("heading", { name: "1 dic 2026" });
    expect(Object.fromEntries(api.history.post[0].data.entries())).toEqual({
      date: "2026-12-01",
      comments: "Buen mes",
      diet: expect.objectContaining({ name: "d.pdf" }),
    });
    expect(screen.getByText("Buen mes")).toBeInTheDocument();
    expect(screen.getByTitle("PDF de Dieta")).toHaveAttribute(
      "src",
      "https://files.test/d.pdf",
    );

    await userEvent.click(screen.getByRole("link", { name: /Tu seguimiento/ }));
    expect(
      await screen.findByRole("link", { name: /^1 dic 2026/ }),
    ).toHaveAttribute("href", "/registros/r1");
    expect(router.state.location.pathname).toBe("/");
  });

  it("requires only the date", async () => {
    api.onPost("/tracking-records").reply(201, record);
    api.onGet("/tracking-records/r1").reply(200, record);
    renderAt("/registros/nuevo");
    const date = screen.getByLabelText("Fecha");

    fireEvent.change(date, { target: { value: "" } });
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Elige una fecha.");
    expect(api.history.post).toHaveLength(0);

    fireEvent.change(date, { target: { value: "2026-12-01" } });
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await screen.findByText("Este registro no tiene PDF");
  });

  it("keeps the form and shows the backend's message when saving fails", async () => {
    api.onPost("/tracking-records").reply(400, { message: ["Fecha inválida"] });
    renderAt("/registros/nuevo");
    await userEvent.type(screen.getByLabelText(/Comentarios/), "Buen mes");
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Fecha inválida");
    expect(screen.getByLabelText(/Comentarios/)).toHaveValue("Buen mes");
  });

  it("rejects a dropped file that is not a PDF", () => {
    renderAt("/registros/nuevo");
    fireEvent.drop(screen.getByLabelText("PDF de InBody"), {
      dataTransfer: {
        files: [new File(["x"], "foto.png", { type: "image/png" })],
      },
    });
    expect(screen.getByRole("alert")).toHaveTextContent(/archivo PDF/);
    expect(screen.queryByText("foto.png")).not.toBeInTheDocument();
  });

  it("removes one PDF on edit and leaves the others alone", async () => {
    const files = { ...record.files, diet: file("d.pdf") };
    api
      .onGet("/tracking-records/r1")
      .replyOnce(200, {
        ...record,
        files: { ...files, routine: file("r.pdf") },
      });
    api.onGet("/tracking-records/r1").reply(200, { ...record, files });
    api.onPatch("/tracking-records/r1").reply(200, { ...record, files });
    renderAt("/registros/r1/editar");

    await userEvent.click(
      await screen.findByRole("button", { name: "Quitar PDF de Rutina" }),
    );
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }));

    await screen.findByRole("heading", { name: "1 dic 2026" });
    expect(Object.fromEntries(api.history.patch[0].data.entries())).toEqual({
      date: "2026-12-01",
      comments: "",
      removeFiles: "routine",
    });
    expect(screen.getByRole("button", { name: "Dieta" })).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Rutina" }),
    ).not.toBeInTheDocument();
  });

  it("uploads the photos that were not removed before saving", async () => {
    const saved = {
      ...record,
      photos: [
        { id: "p2", url: "https://files.test/2.jpg" },
        { id: "p1", url: "https://files.test/1.jpg" },
      ],
    };
    api.onPost("/tracking-records").reply(201, saved);
    api.onGet("/tracking-records/r1").reply(200, saved);
    renderAt("/registros/nuevo");

    await userEvent.upload(screen.getByLabelText("Agregar fotos"), photos(3));
    await userEvent.click(
      await screen.findByRole("button", { name: "Quitar foto 2" }),
    );
    expect(screen.getAllByRole("img", { name: /^Foto/ })).toHaveLength(2);
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }));

    await screen.findByRole("heading", { name: "Fotos" });
    const form = api.history.post[0].data as FormData;
    expect(form.getAll("photos").map((sent) => (sent as File).name)).toEqual([
      "1.jpg",
      "3.jpg",
    ]);
    // The backend's order.
    expect(
      screen
        .getAllByRole("button", { name: /^Ver foto/ })
        .map((button) => button.querySelector("img")?.getAttribute("src")),
    ).toEqual(["https://files.test/2.jpg", "https://files.test/1.jpg"]);
  });

  it("removes a saved photo on edit", async () => {
    const [first, second] = ["p1", "p2"].map((id) => ({
      id,
      url: `https://files.test/${id}.jpg`,
    }));
    api
      .onGet("/tracking-records/r1")
      .replyOnce(200, { ...record, photos: [first, second] });
    api
      .onGet("/tracking-records/r1")
      .reply(200, { ...record, photos: [second] });
    api
      .onPatch("/tracking-records/r1")
      .reply(200, { ...record, photos: [second] });
    renderAt("/registros/r1/editar");

    await userEvent.click(
      await screen.findByRole("button", { name: "Quitar foto 1" }),
    );
    expect(screen.getByRole("img", { name: "Foto 1" })).toHaveAttribute(
      "src",
      second.url,
    );
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }));

    await screen.findByRole("heading", { name: "Fotos" });
    expect(Object.fromEntries(api.history.patch[0].data.entries())).toEqual({
      date: "2026-12-01",
      comments: "",
      removePhotos: "p1",
    });
  });

  it("does not save more than 10 new photos", async () => {
    renderAt("/registros/nuevo");
    await userEvent.upload(screen.getByLabelText("Agregar fotos"), photos(11));

    expect(await screen.findByRole("alert")).toHaveTextContent(/10 fotos/);
    expect(screen.getByRole("button", { name: "Guardar" })).toBeDisabled();

    await userEvent.click(screen.getByRole("button", { name: "Quitar foto 1" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Guardar" })).toBeEnabled();
  });

  it("keeps the other photos when one can't be read", async () => {
    vi.mocked(shrinkPhoto).mockRejectedValueOnce(new Error("bad image"));
    renderAt("/registros/nuevo");
    await userEvent.upload(screen.getByLabelText("Agregar fotos"), photos(3));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No pudimos leer una de las fotos.",
    );
    await waitFor(() =>
      expect(screen.getAllByRole("img", { name: /^Foto/ })).toHaveLength(2),
    );
  });

  it("can't be saved while the photos are being prepared", async () => {
    let finish = () => {};
    vi.mocked(shrinkPhoto).mockImplementationOnce(
      (file) => new Promise((resolve) => (finish = () => resolve(file))),
    );
    renderAt("/registros/nuevo");
    await userEvent.upload(screen.getByLabelText("Agregar fotos"), photos(1));
    expect(screen.getByRole("button", { name: "Guardar" })).toBeDisabled();

    finish();
    await screen.findByRole("img", { name: "Foto 1" });
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Guardar" })).toBeEnabled(),
    );
  });

  it("deletes only after confirming", async () => {
    api.onGet("/tracking-records/r1").reply(200, record);
    api.onGet("/tracking-records").reply(200, []);
    api.onDelete("/tracking-records/r1").reply(204);
    const router = renderAt("/registros/r1");

    await userEvent.click(await screen.findByRole("button", { name: "Eliminar" }));
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(api.history.delete).toHaveLength(0);

    await userEvent.click(screen.getByRole("button", { name: "Eliminar" }));
    await userEvent.click(screen.getByRole("button", { name: "Sí, eliminar" }));

    await screen.findByText("Aún no hay registros");
    expect(router.state.location.pathname).toBe("/");
    expect(api.history.delete).toHaveLength(1);
  });

  it("says so when the record does not exist", async () => {
    api.onGet("/tracking-records/nope").reply(400);
    renderAt("/registros/nope");
    await screen.findByText("Este registro no existe");
  });
});

describe("diet shortcut", () => {
  const withDiet = (name: string) => ({ ...record.files, diet: file(name) });

  it("opens the latest diet, before anything else on the home", async () => {
    api.onGet("/tracking-records").reply(200, [
      { ...record, id: "r3", date: "2026-12-20" },
      { ...record, id: "r2", date: "2026-12-18", files: withDiet("new.pdf") },
      { ...record, files: withDiet("old.pdf") },
    ]);
    renderAt("/");

    const shortcut = await screen.findByRole("link", { name: /Ver mi dieta/ });
    expect(shortcut).toHaveAttribute("href", "https://files.test/new.pdf");
    expect(shortcut).toHaveAttribute("target", "_blank");
    expect(shortcut).toHaveTextContent("18 dic 2026");
    expect(within(screen.getByRole("main")).getAllByRole("link")[0]).toBe(
      shortcut,
    );
  });

  it("is not shown when no record has a diet", async () => {
    api.onGet("/tracking-records").reply(200, [record]);
    renderAt("/");

    await screen.findByRole("heading", { name: "Registros" });
    expect(
      screen.queryByRole("link", { name: /Ver mi dieta/ }),
    ).not.toBeInTheDocument();
  });
});

describe("portions shortcut", () => {
  const findShortcut = () =>
    screen.findByRole("link", { name: /Listas de porciones/ });

  it("opens the PDF bundled with the web", async () => {
    api.onGet("/tracking-records").reply(200, []);
    renderAt("/");

    const shortcut = await findShortcut();
    expect(shortcut).toHaveAttribute("target", "_blank");
    // The file itself is not in git, so CI can't check that it exists.
    expect(shortcut).toHaveAttribute("href", "/listas-de-porciones.pdf");
  });

  it("stays when the records can't be loaded", async () => {
    api.onGet("/tracking-records").reply(500);
    renderAt("/");

    // The query retries once, after a second.
    await screen.findByText("No pudimos cargar tu seguimiento.", undefined, {
      timeout: 3000,
    });
    expect(await findShortcut()).toBeInTheDocument();
  });
});

describe("InBody", () => {
  const inbodyPdf = { ...record.files, inbody: file("i.pdf") };
  const inHome = (name: string) =>
    within(screen.getByRole("region", { name }));

  it("shows the latest values by body part, and every test in the history", async () => {
    api.onGet("/tracking-records").reply(200, [
      { ...record, id: "r3", date: "2026-12-20" },
      { ...record, id: "r2", date: "2026-12-18", inbodyValues },
      {
        ...record,
        inbodyValues: { ...inbodyValues, weight: 80, muscleMass: null },
      },
    ]);
    renderAt("/");

    const muscle = within(await screen.findByRole("region", { name: "Músculo" }));
    expect(muscle.getByText("27.3 kg")).toBeInTheDocument();
    expect(muscle.getByText("106.7%")).toBeInTheDocument();
    expect(muscle.getByText("Sin datos")).toBeInTheDocument();
    expect(inHome("Grasa").getByText("286.8%")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Editar valores" })).toHaveAttribute(
      "href",
      "/registros/r2/editar#inbody",
    );

    // Oldest first, as on the sheet.
    const rows = within(screen.getByRole("table"))
      .getAllByRole("row")
      .map((row) => row.textContent);
    expect(rows.slice(1)).toEqual([
      "1 dic 202680.0Sin datos26.0",
      "18 dic 202678.532.726.0",
    ]);
    expect(screen.getByText("−1.5 kg desde el anterior")).toBeInTheDocument();
  });

  it("asks for the values of an InBody newer than the ones shown", async () => {
    api.onGet("/tracking-records").reply(200, [
      { ...record, id: "r2", date: "2026-12-18", files: inbodyPdf },
      { ...record, inbodyValues },
    ]);
    renderAt("/");

    await screen.findByText(/El InBody del 18 dic 2026/);
    expect(
      screen.getByRole("link", { name: "Agregar valores" }),
    ).toHaveAttribute("href", "/registros/r2/editar#inbody");
  });

  it("does not ask for the values of an older InBody", async () => {
    api.onGet("/tracking-records").reply(200, [
      { ...record, id: "r2", date: "2026-12-18", inbodyValues },
      { ...record, files: inbodyPdf },
    ]);
    renderAt("/");

    await screen.findByRole("link", { name: "Editar valores" });
    expect(
      screen.queryByRole("link", { name: "Agregar valores" }),
    ).not.toBeInTheDocument();
  });

  it("saves the values typed for each zone and shows them", async () => {
    api.onPost("/tracking-records").reply(201, { ...record, inbodyValues });
    api.onGet("/tracking-records/r1").reply(200, { ...record, inbodyValues });
    renderAt("/registros/nuevo");

    // Choosing the PDF is what brings up the fields.
    expect(screen.queryByLabelText("Peso (kg)")).not.toBeInTheDocument();
    await userEvent.upload(screen.getByLabelText("PDF de InBody"), pdf("i.pdf"));
    await userEvent.type(screen.getByLabelText("Peso (kg)"), "78,5");
    await userEvent.type(screen.getByLabelText("Grasa, tronco (kg)"), "11.5");
    await userEvent.selectOptions(
      screen.getByLabelText("Grasa, tronco (evaluación)"),
      "Alto",
    );
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }));

    await screen.findByRole("heading", { name: "1 dic 2026" });
    const sent = JSON.parse(api.history.post[0].data.get("inbodyValues"));
    expect(sent).toMatchObject({ weight: 78.5, muscleMass: null });
    expect(sent.fat.trunk).toEqual({ kg: 11.5, percent: null, level: "high" });
    expect(inHome("Grasa").getByText("11.5 kg")).toBeInTheDocument();
  });

  it("points at the value that is not a number instead of saving", async () => {
    renderAt("/registros/nuevo");
    await userEvent.click(
      screen.getByRole("button", { name: "Agregar valores" }),
    );
    const arm = screen.getByLabelText("Músculo, brazo izquierdo (kg)");
    await userEvent.type(arm, "3.4.8");
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }));

    expect(arm).toHaveFocus();
    expect(arm).toBeInvalid();
    expect(screen.getByRole("alert")).toHaveTextContent(/valores marcados/);
    expect(api.history.post).toHaveLength(0);
  });

  it("sends the values on edit only when they changed, and empty to clear them", async () => {
    const saved = {
      ...record,
      inbodyValues,
    };
    api.onGet("/tracking-records/r1").reply(200, saved);
    api.onPatch("/tracking-records/r1").reply(200, saved);
    const router = renderAt("/registros/r1/editar");

    await screen.findByLabelText("Peso (kg)");
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await screen.findByRole("heading", { name: "1 dic 2026" });
    expect(api.history.patch[0].data.has("inbodyValues")).toBe(false);

    await router.navigate("/registros/r1/editar");
    await screen.findByLabelText("Peso (kg)");
    for (const input of screen.getAllByLabelText(/\((kg|%)\)$/)) {
      fireEvent.change(input, { target: { value: "" } });
    }
    for (const select of screen.getAllByLabelText(/\(evaluación\)$/)) {
      fireEvent.change(select, { target: { value: "" } });
    }
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await screen.findByRole("heading", { name: "1 dic 2026" });
    expect(api.history.patch[1].data.get("inbodyValues")).toBe("");
  });
});
