import { uploadMobilityFile } from "@/core/mobility/actions/upload-mobility-file.action";
import { mgpApi } from "@/core/api/mgpApi";

jest.mock("@/core/api/mgpApi", () => ({
  mgpApi: {
    post: jest.fn(),
  },
}));

const mockedMgpApi = mgpApi as jest.Mocked<typeof mgpApi>;

const pdf = {
  uri: "file:///routine.pdf",
  fileName: "routine.pdf",
  mimeType: "application/pdf",
};

describe("uploadMobilityFile", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("posts a FormData whose only field is `file` and returns the created file", async () => {
    const created = {
      id: "file-1",
      url: "https://cdn.example.com/routine.pdf",
      mimeType: "application/pdf",
    };
    mockedMgpApi.post.mockResolvedValue({ data: created });

    await expect(uploadMobilityFile(pdf)).resolves.toEqual(created);

    expect(mockedMgpApi.post).toHaveBeenCalledWith(
      "/mobility-exercises/files",
      expect.any(FormData),
    );
    const formData = mockedMgpApi.post.mock.calls[0][1] as FormData;
    expect(Array.from(formData.keys())).toEqual(["file"]);
  });

  it("maps a 413 to a Spanish message", async () => {
    mockedMgpApi.post.mockRejectedValue({
      isAxiosError: true,
      response: { status: 413, data: { message: "File too large" } },
    });

    await expect(uploadMobilityFile(pdf)).rejects.toThrow(
      "El archivo supera 5 MB.",
    );
  });

  it("maps a 400 to a Spanish message", async () => {
    mockedMgpApi.post.mockRejectedValue({
      isAxiosError: true,
      response: { status: 400, data: { message: "Unsupported file type" } },
    });

    await expect(uploadMobilityFile(pdf)).rejects.toThrow(
      "Formato no soportado. Usa PDF, JPG, PNG o WebP.",
    );
  });

  it("propagates the backend message for other errors", async () => {
    mockedMgpApi.post.mockRejectedValue({
      isAxiosError: true,
      response: { status: 429, data: { message: "Too many requests" } },
    });

    await expect(uploadMobilityFile(pdf)).rejects.toThrow("Too many requests");
  });

  it("falls back to a generic message when the error has no response", async () => {
    mockedMgpApi.post.mockRejectedValue(new Error("Network error"));

    await expect(uploadMobilityFile(pdf)).rejects.toThrow(
      "Error al subir el archivo",
    );
  });
});
