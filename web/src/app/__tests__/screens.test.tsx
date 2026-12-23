import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MockAdapter from "axios-mock-adapter";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { mgpApi } from "@/core/api/mgpApi";
import { shrinkPhoto } from "@/helpers/shrink-photo";
import { tokenStorage } from "@/helpers/token-storage";
import { useAuthStore } from "@/presentation/auth/store/useAuthStore";
import { queryClient } from "@/presentation/common/query-client";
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
    expect(await screen.findByText("1 dic 2026")).toBeInTheDocument();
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
    // The backend's order, each one linked to its full size.
    expect(
      screen
        .getAllByRole("link", { name: /^Foto/ })
        .map((link) => link.getAttribute("href")),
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
