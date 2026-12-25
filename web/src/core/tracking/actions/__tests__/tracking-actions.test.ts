import MockAdapter from "axios-mock-adapter";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { mgpApi } from "@/core/api/mgpApi";
import { createTrackingRecord } from "../create-tracking-record.action";
import { deleteTrackingRecord } from "../delete-tracking-record.action";
import { getTrackingRecord } from "../get-tracking-record.action";
import { getTrackingRecords } from "../get-tracking-records.action";
import { updateTrackingRecord } from "../update-tracking-record.action";

const pdf = (name: string) =>
  new File(["%PDF"], name, { type: "application/pdf" });
const photo = (name: string) => new File(["x"], name, { type: "image/jpeg" });

const noPhotoChanges = { newPhotos: [], removedPhotoIds: [] };

const apiRecord = {
  id: "r1",
  date: "2026-12-22",
  comments: "Buen mes",
  files: {
    diet: { url: "https://files.test/d.pdf", fileName: "d.pdf" },
    inbody: null,
    routine: null,
  },
  photos: [{ id: "p1", url: "https://files.test/1.jpg" }],
  inbodyValues: null,
};

const sentFields = (data: unknown) =>
  Object.fromEntries((data as FormData).entries());

let api: MockAdapter;
beforeEach(() => {
  api = new MockAdapter(mgpApi, { onNoMatch: "throwException" });
});
afterEach(() => api.restore());

describe("getTrackingRecords", () => {
  it("returns the history, with missing comments as an empty text", async () => {
    api
      .onGet("/tracking-records")
      .reply(200, [apiRecord, { ...apiRecord, id: "r2", comments: null }]);

    expect(await getTrackingRecords()).toEqual([
      apiRecord,
      { ...apiRecord, id: "r2", comments: "" },
    ]);
  });

  it("throws the backend's message", async () => {
    api.onGet("/tracking-records").reply(500, { message: "Falló" });
    await expect(getTrackingRecords()).rejects.toThrow("Falló");
  });
});

describe("getTrackingRecord", () => {
  it("returns the record, with missing comments as an empty text", async () => {
    api
      .onGet("/tracking-records/r1")
      .reply(200, { ...apiRecord, comments: null });
    expect(await getTrackingRecord("r1")).toEqual({
      ...apiRecord,
      comments: "",
    });
  });

  // 400: the id in the URL is not a UUID, so no record can have it.
  it.each([400, 404])("returns null on a %i", async (status) => {
    api.onGet("/tracking-records/nope").reply(status);
    expect(await getTrackingRecord("nope")).toBeNull();
  });

  it("throws on any other failure", async () => {
    api.onGet("/tracking-records/r1").networkError();
    await expect(getTrackingRecord("r1")).rejects.toThrow(
      "No pudimos cargar el registro",
    );
  });
});

describe("createTrackingRecord", () => {
  it("sends only the fields that have a value", async () => {
    api
      .onPost("/tracking-records")
      .reply(201, { ...apiRecord, comments: null });

    const created = await createTrackingRecord({
      date: "2026-12-22",
      comments: "",
      // A PDF picked and then removed in the form.
      files: { diet: pdf("d.pdf"), routine: null },
      ...noPhotoChanges,
    });

    // The backend rejects removeFiles here.
    expect(sentFields(api.history.post[0].data)).toEqual({
      date: "2026-12-22",
      diet: expect.objectContaining({ name: "d.pdf" }),
    });
    expect(created).toEqual({ ...apiRecord, comments: "" });
  });

  it("sends the comments", async () => {
    api.onPost("/tracking-records").reply(201, apiRecord);
    await createTrackingRecord({
      date: "2026-12-22",
      comments: "Buen mes",
      files: {},
      ...noPhotoChanges,
    });
    expect(sentFields(api.history.post[0].data)).toEqual({
      date: "2026-12-22",
      comments: "Buen mes",
    });
  });

  it("sends each photo in order, and never removePhotos", async () => {
    api.onPost("/tracking-records").reply(201, apiRecord);
    await createTrackingRecord({
      date: "2026-12-22",
      comments: "",
      files: {},
      newPhotos: [photo("1.jpg"), photo("2.jpg")],
      removedPhotoIds: ["p1"],
    });

    const form = api.history.post[0].data as FormData;
    expect(form.getAll("photos")).toEqual([
      expect.objectContaining({ name: "1.jpg" }),
      expect.objectContaining({ name: "2.jpg" }),
    ]);
    // The backend rejects it here.
    expect(form.has("removePhotos")).toBe(false);
  });

  it("throws the backend's validation message", async () => {
    api.onPost("/tracking-records").reply(400, { message: ["Fecha inválida"] });
    await expect(
      createTrackingRecord({
        date: "x",
        comments: "",
        files: {},
        ...noPhotoChanges,
      }),
    ).rejects.toThrow("Fecha inválida");
  });
});

describe("updateTrackingRecord", () => {
  it("sends replaced PDFs as files and removed ones in removeFiles", async () => {
    api
      .onPatch("/tracking-records/r1")
      .reply(200, { ...apiRecord, comments: null });

    const updated = await updateTrackingRecord("r1", {
      date: "2026-12-22",
      comments: "Buen mes",
      files: { diet: null, inbody: pdf("i.pdf"), routine: null },
      ...noPhotoChanges,
    });

    expect(sentFields(api.history.patch[0].data)).toEqual({
      date: "2026-12-22",
      comments: "Buen mes",
      inbody: expect.objectContaining({ name: "i.pdf" }),
      removeFiles: "diet,routine",
    });
    expect(updated).toEqual({ ...apiRecord, comments: "" });
  });

  it("sends empty comments to clear them, and nothing about unchanged PDFs", async () => {
    api.onPatch("/tracking-records/r1").reply(200, apiRecord);
    await updateTrackingRecord("r1", {
      date: "2026-12-22",
      comments: "",
      files: {},
      ...noPhotoChanges,
    });
    expect(sentFields(api.history.patch[0].data)).toEqual({
      date: "2026-12-22",
      comments: "",
    });
  });

  it("sends new photos and the ids of the removed ones", async () => {
    api.onPatch("/tracking-records/r1").reply(200, apiRecord);
    await updateTrackingRecord("r1", {
      date: "2026-12-22",
      comments: "",
      files: {},
      newPhotos: [photo("3.jpg")],
      removedPhotoIds: ["p1", "p2"],
    });
    expect(sentFields(api.history.patch[0].data)).toEqual({
      date: "2026-12-22",
      comments: "",
      photos: expect.objectContaining({ name: "3.jpg" }),
      removePhotos: "p1,p2",
    });
  });

  it("throws the backend's message", async () => {
    api.onPatch("/tracking-records/r1").reply(404, { message: "No existe" });
    await expect(
      updateTrackingRecord("r1", {
        date: "2026-12-22",
        comments: "",
        files: {},
        ...noPhotoChanges,
      }),
    ).rejects.toThrow("No existe");
  });
});

describe("deleteTrackingRecord", () => {
  // 404: already deleted, e.g. from another tab.
  it.each([204, 404])("resolves on a %i", async (status) => {
    api.onDelete("/tracking-records/r1").reply(status);
    await expect(deleteTrackingRecord("r1")).resolves.toBeUndefined();
    expect(api.history.delete).toHaveLength(1);
  });

  it("throws on any other failure", async () => {
    api.onDelete("/tracking-records/r1").networkError();
    await expect(deleteTrackingRecord("r1")).rejects.toThrow(
      "No pudimos eliminar el registro",
    );
  });
});
